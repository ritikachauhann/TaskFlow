require('dotenv').config();
const express         = require('express');
const http            = require('http');
const cors            = require('cors');
const morgan          = require('morgan');
const { graphqlHTTP } = require('express-graphql');
const { connectDB }   = require('./config/db');
const schema          = require('./graphql/schema');
const rootResolver    = require('./graphql/resolvers');
const socketManager   = require('./sockets/socketManager');
require('./models/index');

const app        = express();
const httpServer = http.createServer(app);

app.use(cors({ origin: '*', methods: ['GET','POST','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'TaskFlow API' }));

app.use('/graphql', graphqlHTTP(function(req) {
  return {
    schema,
    rootValue: rootResolver,
    context:   { req },
    graphiql:  true,
    customFormatErrorFn: function(err) {
      console.error('GraphQL Error:', err.message);
      return { message: err.message };
    }
  };
}));

app.use(function(_, res) { res.status(404).json({ error: 'Not found' }); });

const PORT = process.env.PORT || 4000;

const start = async () => {
  await connectDB();
  socketManager.init(httpServer);
  console.log('✅ Socket.io initialized');
  httpServer.listen(PORT, function() {
    console.log('\n🚀 Server running on port ' + PORT);
    console.log('📡 GraphQL: http://localhost:' + PORT + '/graphql');
    console.log('🔌 Sockets: ws://localhost:' + PORT + '\n');
  });
};

start();
