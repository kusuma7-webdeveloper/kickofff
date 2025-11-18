const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const auth = require('../middleware/auth');

// Get all posts
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find({ status: 'active' })
      .populate('author', 'username avatar')
      .populate('likes.user', 'username')
      .populate('comments.user', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments({ status: 'active' });

    console.log('✅ Posts fetched successfully:', {
      count: posts.length,
      total,
      page,
      requestedBy: req.user.username
    });

    res.json({
      success: true,
      posts,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('❌ Get posts error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get user's posts
router.get('/my-posts', auth, async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user.id, status: 'active' })
      .populate('author', 'username avatar')
      .populate('likes.user', 'username')
      .populate('comments.user', 'username avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, posts });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create a new post
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, content } = req.body;

    // Support both formats: content-only or title+description
    const postContent = content || description;
    
    if (!postContent || postContent.trim().length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Post content is required' 
      });
    }

    const postData = {
      content: postContent.trim(),
      author: req.user.id
    };

    // Add title if provided
    if (title && title.trim().length > 0) {
      postData.title = title.trim();
    }

    // Add description if provided and different from content
    if (description && description.trim().length > 0 && description !== content) {
      postData.description = description.trim();
    }

    const post = new Post(postData);

    await post.save();
    await post.populate('author', 'username avatar');

    console.log('✅ Post created successfully:', {
      id: post._id,
      author: post.author.username,
      content: post.content.substring(0, 50) + '...',
      hasTitle: !!post.title
    });

    res.status(201).json({ success: true, post });
  } catch (error) {
    console.error('❌ Create post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update a post
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, description, content } = req.body;
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Update content (priority: content > description)
    if (content && content.trim().length > 0) {
      post.content = content.trim();
    } else if (description && description.trim().length > 0) {
      post.content = description.trim();
    }

    // Update title if provided
    if (title !== undefined) {
      post.title = title.trim();
    }

    // Update description if provided and different from content
    if (description && description.trim().length > 0 && description !== content) {
      post.description = description.trim();
    }

    await post.save();
    await post.populate('author', 'username avatar');

    console.log('✅ Post updated successfully:', {
      id: post._id,
      author: post.author.username,
      content: post.content.substring(0, 50) + '...'
    });

    res.json({ success: true, post });
  } catch (error) {
    console.error('❌ Update post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete a post
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    post.status = 'deleted';
    await post.save();

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Like/Unlike a post
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const existingLike = post.likes.find(like => like.user.toString() === req.user.id);
    const action = existingLike ? 'unliked' : 'liked';

    if (existingLike) {
      // Unlike
      post.likes = post.likes.filter(like => like.user.toString() !== req.user.id);
    } else {
      // Like
      post.likes.push({ user: req.user.id });
    }

    await post.save();
    await post.populate('likes.user', 'username');
    await post.populate('author', 'username');

    console.log(`✅ Post ${action} successfully:`, {
      postId: post._id,
      postAuthor: post.author.username,
      actionBy: req.user.username,
      totalLikes: post.likes.length
    });

    res.json({ success: true, post, likes: post.likes });
  } catch (error) {
    console.error('❌ Like post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add comment to post
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    post.comments.push({
      user: req.user.id,
      text: text.trim()
    });

    await post.save();
    await post.populate('comments.user', 'username avatar');

    res.json({ success: true, comments: post.comments });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete comment
router.delete('/:postId/comment/:commentId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const comment = post.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.user.toString() !== req.user.id && post.author.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    post.comments.pull(req.params.commentId);
    await post.save();

    res.json({ success: true, message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
