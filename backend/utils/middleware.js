import jwt from 'jsonwebtoken'
import User from'../models/user.js'


const tokenExtractor = (request, response, next) => {
	const authorization = request.get('authorization')
  
	if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
	  request.token = authorization.substring(7) //
	} else {
	  request.token = null
	}
  
	next()
	}

	const userExtractor = async (request, response, next) => {
		if (request.token) {
		  try {
			const decodedToken = jwt.verify(request.token, process.env.SECRET)
	  
			if (!decodedToken.id) {
			  return response.status(401).json({ error: 'invalid token' })
			}
	  
			request.user = await User.findById(decodedToken.id)
		  } catch (error) {
			return response.status(401).json({ error: 'token invalid or expired' })
		  }
		}
	  
		next()
	  }
	  

  export default {
	tokenExtractor,
	userExtractor
  }