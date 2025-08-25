const http = require('http');
const fs = require('fs');
const path = require('path');

//Define
const PORT = 3000;

//File paths
const usersDataPath = path.join(__dirname, 'data', 'users.json');
const postsDataPath = path.join(__dirname, 'data', 'posts.json');

//Helper functions to read JSON files
function readJSONFile(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (error) {
    console.log(`Error reading file ${filePath}: ${error.message}`);
    return null;
  }
}

//Create HTTP server
const server = http.createServer((req, res) => {
  //Ser response headers
  res.setHeader('Content-Type', 'application/json');

  //Parse the URL
  const parsedURL = new URL(`http://${req.host}${req.url}`);
  const path = parsedURL.pathname;
  const trimmedPath = path.replace(/^\/+|\/+$/g, '');

  //Get Query params
  const queryParams = new URLSearchParams(parsedURL.search);

  //Log the request
  console.log(`Request received: ${req.method} ${path}`);

  switch (trimmedPath) {
    case 'users': {
      //Return user data
      const userData = readJSONFile(usersDataPath);

      if (userData) {
        //Check if we need to filter by id
        if (queryParams.has('id')) {
          const userId = parseInt(queryParams.get('id'));
          const user = userData.users.find(user => user.id === userId);

          if (user) {
            res.statusCode = 200;
            res.end(JSON.stringify(user));
          } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'user not found' }));
          }
        } else {
          res.statusCode = 200;
          res.end(JSON.stringify(userData));
        }
      } else {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: 'Could not read user data' }));
      }
      break;
    }

    case 'posts': {
      //Return posts data
      const postData = readJSONFile(postsDataPath);

      if (postData) {
        //Check if we need to filter by id
        if (queryParams.has('id')) {
          const postId = parseInt(queryParams.get('id'));
          const post = postData.posts.find(post => post.id === postId);

          if (post) {
            res.statusCode = 200;
            res.end(JSON.stringify(post));
          } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'post not found' }));
          }
        } else {
          res.statusCode = 200;
          res.end(JSON.stringify(postData));
        }
      } else {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: 'could not read post data' }));
      }
      break;
    }

    case 'status': {
      //return server status
      const uptime = process.uptime();
      const status = {
        status: 'online',
        timestamp: new Date().toISOString(),
        uptime,
        memory: process.memoryUsage(),
        cpu: process.cpuUsage(),
        node_version: process.version,
        routes: ['/users', '/posts', '/status'],
      };

      res.statusCode = 200;
      res.end(JSON.stringify(status));
      break;
    }

    default: {
      //Return available endpoints
      const endpoints = {
        endpoints: [
          {
            path: '/users',
            description:
              'Returns list of users or a specific user with ?id=<user_id>',
            method: 'GET',
          },
          {
            path: '/posts',
            description:
              'Returns list of users or a specific post with ?id=<post_id>',
            method: 'GET',
          },
          {
            path: '/status',
            description: 'Returns current server status metrics',
            method: 'GET',
          },
        ],
      };

      res.statusCode = 200;
      res.end(JSON.stringify(endpoints));
      break;
    }
  }
});

//Start the server
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
  console.log(`available routes:`);
  console.log(`-http:localhost:${PORT}/users`);
  console.log(`-http:localhost:${PORT}/posts`);
  console.log(`-http:localhost:${PORT}/status`);
});
