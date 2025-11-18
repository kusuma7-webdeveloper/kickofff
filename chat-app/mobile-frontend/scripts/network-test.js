#!/usr/bin/env node

const http = require('http');
const os = require('os');

// Get local IP addresses
function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  
  for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
      if (interface.family === 'IPv4' && !interface.internal) {
        ips.push({
          name,
          address: interface.address,
          netmask: interface.netmask
        });
      }
    }
  }
  
  return ips;
}

// Test HTTP connection
function testConnection(host, port, path = '/api/health') {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: host,
      port: port,
      path: path,
      method: 'GET',
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          success: true,
          status: res.statusCode,
          data: data
        });
      });
    });

    req.on('error', (err) => {
      resolve({
        success: false,
        error: err.message
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        success: false,
        error: 'Connection timeout'
      });
    });

    req.end();
  });
}

// Main diagnostic function
async function runDiagnostics() {
  console.log('🔍 Chat App Mobile - Network Diagnostics\n');
  
  // 1. Show local IP addresses
  console.log('📍 Local IP Addresses:');
  const ips = getLocalIPs();
  if (ips.length === 0) {
    console.log('   ❌ No network interfaces found');
    return;
  }
  
  ips.forEach(ip => {
    console.log(`   📱 ${ip.name}: ${ip.address}`);
  });
  console.log('');
  
  // 2. Test backend connectivity
  console.log('🔗 Testing Backend Connectivity:');
  
  for (const ip of ips) {
    console.log(`   Testing ${ip.address}:5000...`);
    const result = await testConnection(ip.address, 5000);
    
    if (result.success) {
      console.log(`   ✅ ${ip.address}:5000 - Status: ${result.status}`);
      try {
        const data = JSON.parse(result.data);
        if (data.status === 'OK') {
          console.log(`   📊 Database: ${data.database}`);
          console.log(`   ⏰ Timestamp: ${data.timestamp}`);
        }
      } catch (e) {
        console.log(`   📄 Response: ${result.data.substring(0, 100)}...`);
      }
    } else {
      console.log(`   ❌ ${ip.address}:5000 - ${result.error}`);
    }
  }
  
  console.log('');
  
  // 3. Configuration recommendations
  console.log('⚙️  Configuration Recommendations:');
  
  const primaryIP = ips[0]?.address;
  if (primaryIP) {
    console.log(`   📝 Update src/config/api.js with:`);
    console.log(`   
   const config = {
     development: {
       API_BASE_URL: 'http://${primaryIP}:5000/api',
       SOCKET_URL: 'http://${primaryIP}:5000',
     },
   };`);
  }
  
  console.log('');
  
  // 4. Troubleshooting tips
  console.log('🛠️  Troubleshooting Tips:');
  console.log('   1. Ensure backend server is running: npm run dev');
  console.log('   2. Check firewall settings allow Node.js connections');
  console.log('   3. Verify mobile device is on same WiFi network');
  console.log('   4. Test manually: curl http://YOUR_IP:5000/api/health');
  console.log('   5. Check router AP isolation settings');
  
  console.log('\n✨ Diagnostics complete!');
}

// Run diagnostics
runDiagnostics().catch(console.error);
