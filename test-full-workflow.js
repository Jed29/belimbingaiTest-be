const http = require('http');

function makeRequest(path, method = 'GET', data = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(responseData);
          resolve({
            statusCode: res.statusCode,
            data: jsonData
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            data: responseData
          });
        }
      });
    });
    
    req.on('error', (err) => {
      reject(err);
    });
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function testFullWorkflow() {
  try {
    const registerData = {
      name: 'John Doe',
      email: 'john.doe@test.com',
      password: 'password123'
    };
    
    const registerResponse = await makeRequest('/api/auth/register', 'POST', registerData);
    
    if (registerResponse.statusCode !== 201) {
      throw new Error('Registration failed');
    }

    const loginData = {
      email: 'john.doe@test.com',
      password: 'password123'
    };
    
    const loginResponse = await makeRequest('/api/auth/login', 'POST', loginData);
    
    if (loginResponse.statusCode !== 200) {
      throw new Error('Login failed');
    }
    
    const token = loginResponse.data.data.token;

    const accountData = {
      deposit_type_id: 2
    };
    
    const accountResponse = await makeRequest('/api/accounts/create', 'POST', accountData, token);
    
    if (accountResponse.statusCode !== 201) {
      throw new Error('Account creation failed');
    }

    const depositData = {
      amount: 1000000,
      transaction_date: '2024-01-15'
    };
    
    const depositResponse = await makeRequest('/api/transactions/deposit', 'POST', depositData, token);
    
    if (depositResponse.statusCode !== 201) {
      throw new Error('Deposit failed');
    }

    const balanceResponse = await makeRequest('/api/accounts/balance', 'GET', null, token);

    const withdrawalData = {
      amount: 200000,
      transaction_date: '2024-02-01'
    };
    
    const withdrawalResponse = await makeRequest('/api/transactions/withdrawal', 'POST', withdrawalData, token);
    
    if (withdrawalResponse.statusCode !== 201) {
      throw new Error('Withdrawal failed');
    }

    const historyResponse = await makeRequest('/api/transactions/history', 'GET', null, token);
    const profileResponse = await makeRequest('/api/auth/profile', 'GET', null, token);

  } catch (error) {
  }
}

testFullWorkflow();