import './dotenv.js'
import express from 'express'
import mongoose from 'mongoose'

import blogsRouter from './controllers/blogs.js'
import usersRouter from './controllers/users.js'
import loginRouter from './controllers/login.js'

import middleware from './utils/middleware.js'


import config from './utils/config.js'
import logger from './utils/logger.js'

const app = express()
logger.info('Connecting to mongodb')
// logger.info('Connecting to ', config.MONGODB_URI)

try {
    await mongoose.connect(config.MONGODB_URI)
    logger.info('Connected to MongoDB')
} catch(exception){
    logger.error('Error connecting to MongoDB:', exception.message)
}

app.use(express.json())

app.use(middleware.tokenExtractor)
app.use('/api/blogs', blogsRouter)
app.use('/api/users', usersRouter)
app.use('/api/login', loginRouter)

import testingRouter from  './controllers/testing.js'
if (process.env.NODE_ENV === 'test') {
    app.use('/api/testing', testingRouter)
  }

export default app