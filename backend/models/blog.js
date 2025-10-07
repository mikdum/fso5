import '../dotenv.js'
import { Schema, model, connect,mongoose } from 'mongoose'
const blogSchema = Schema({
	title: String,
	author: String,
	url: String,
    likes: { type: Number, default: 0 },
	user: {
		type: mongoose.Schema.Types.ObjectId,
		ref: 'User'
	  }
})
blogSchema.set('toJSON', {
	transform: (document, returnedObject) => {
		returnedObject.id = returnedObject._id.toString()
		delete returnedObject._id
		delete returnedObject.__v
	}
})


const mongoUrl = process.env.MONGODB_URI
connect(mongoUrl)
const Blog = model('Blog', blogSchema)


export default Blog
