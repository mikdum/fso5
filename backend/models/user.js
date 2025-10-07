import '../dotenv.js'
import { Schema, model, connect,mongoose } from 'mongoose'
const blogSchema = Schema({
	blogs: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Blog'
        }
    ],
    username: {
        type: String,
        minLength: 3,
        unique: true,
        required: true
    },
    name: String,
    passwordHash: String,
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
const User = model('User', blogSchema)


export default User
