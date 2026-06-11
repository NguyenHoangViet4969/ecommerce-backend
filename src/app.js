import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import ExpressMongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import compression from 'compression';
import 'dotenv/config'
import router from './routes/index.js';
import { StatusCodes, ReasonPhrases } from 'http-status-codes';

const app = express();

// console.log(`Process::`, process.env)

//init middlewares
app.use(morgan('dev'));  //sử dụng cho dev bật mode này
// app.use(morgan('combined'));  sử dụng cho production bật mode này
// app.use(morgan('tiny'));
// app.use(morgan('short'));
// app.use(morgan('common'));



// set security HTTP headers
app.use(helmet());

// parse json request body
app.use(express.json());

// parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// sanitize request data
app.use(xss()); // prevent XSS attacks
app.use(ExpressMongoSanitize()); // sanitize data

// gzip compression
app.use(compression());

//init db
await import ('./dbs/init.mongodb.js');

// import { checkOverload } from './helpers/check.connect.js';
// checkOverload();

//init routes
app.use('/', router);


//handling errors
app.use((req, res, next) => {
  const error = new Error(ReasonPhrases.NOT_FOUND);
  error.status = StatusCodes.NOT_FOUND;
  next(error);
});

app.use((error, req, res, next) => {
  const statusCode = error.status || 500;
  res.status(statusCode).json({
    status: 'error',
    code: statusCode,
    // stack: error.stack,
    message: error.message || ReasonPhrases.INTERNAL_SERVER_ERROR,
  })
});

export default app;