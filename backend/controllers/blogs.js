import { Router } from 'express'
import Blog from '../models/blog.js'
import middleware from '../utils/middleware.js'

const router = Router()

router.get('/', async (req, res) => {
	const blogs = await Blog.find({}).populate('user', { username: 1, name: 1, id: 1 })
	// console.log(blogs)
	res.json(blogs)
})

router.delete('/:id', middleware.userExtractor, async (request, response, next) => {
	const user = request.user
	
	if (!user) {
		return response.status(401).json({ error: 'token missing or invalid' })
	}
	
	
	try {
		const blog = await Blog.findById(request.params.id)
		
		if (!blog) {
			return response.status(404).json({ error: 'Blog does not exist' })
		}
		
		// console.log("🚀 ~ blog.user:", blog.user)
		// console.log("🚀 ~ console:", user)
		
		if (!user.equals(blog.user)) {
			// console.log("🚀 ~ !user.equals(blog.user):", !user.equals(blog.user))
			return response.status(403)
			.json({ error: 'You dont have permissions to delete the blog' })
		}
		
		await Blog.deleteOne({ _id: request.params.id })
	//	console.log("🚀 ~  request.params.id:",  request.params.id)

		return response.status(204).json({message:"deleted"})

	}
	catch (err) {
		next(err)
	}

})


router.post('/', middleware.userExtractor, async (request, response, next) => {
	const user = request.user
	// console.log("🚀 ~ user:", user)


	if (!user) {
		return response.status(401).json({ error: 'token missing or invalid' })
	}

	const body = request.body



	try {
		//console.log("🚀 ~ request.body:", request.body)
		let errorMessage = ''
		if (!body.title) {
			errorMessage = 'title is missing,'
		}
		if (!body.url) {
			errorMessage = 'url is missing,'
		}
		if (!body.url && !body.title) {
			errorMessage = ' title and url are missing'
		}

		// console.log("🚀 ~ errorMessage:", errorMessage)

		if (errorMessage !== '') {
			return response.status(400).json({ error: errorMessage })
		}

		const blog = new Blog({ ...body, user: user._id })

		const savedBlog = await blog.save()
		
		user.blogs = user.blogs.concat(savedBlog._id)
		await user.save()
		await savedBlog.populate('user', { username: 1, name: 1, id: 1 })

		return response.status(201).json(savedBlog)
	} catch (err) {
		next(err)  // отдаст в error handler
	}

})

router.put('/:id', middleware.userExtractor, async (request, response, next) => {
	const user = request.user
	if (!user) {
		return response.status(401).json({ error: 'token missing or invalid' })
	}
	//console.log("🚀 ~ request.body:", request.body)
	try {
		const blog = await Blog
			.findById(request.params.id)

		if (!blog) {
			return response.status(404).json({ error: 'Blog does not exist' })
		}
		// if (!user.equals(blog.user)) {
		// 	response.status(403)
		// 		.json({ error: 'You dont have permissions to modify the blog' })
		// }

		blog.likes = request.body.likes
		//	console.log("🚀 ~ request.updatedBlog:", blog)
		const savedBlog = await blog.save()
		await savedBlog.populate('user', { username: 1, name: 1, id: 1 })
		response.status(200).json(savedBlog)
	} catch (err) {
		next(err)
	}
})



export default router