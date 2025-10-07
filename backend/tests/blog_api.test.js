import listHelper from '../utils/list_helper.js'
import { test, describe, beforeEach, after } from 'node:test';
import mongoose from 'mongoose'
import assert from 'node:assert'

import supertest from 'supertest'
import app from '../app.js'
import Blog from '../models/blog.js'

import logger from '../utils/logger.js'


import bcrypt  from 'bcrypt'
import User from '../models/user.js'
let token


const api = supertest(app)


beforeEach(async () => {
	await Blog.deleteMany({})
	await User.deleteMany({})
	
	const saltRounds = 10
	const passwordHash = await bcrypt.hash("password", saltRounds)
  
	const user = new User({ username: 'testuser', name: 'Test', passwordHash })
	await user.save()

	const loginRes = await api
    .post('/api/login')
    .send({ username: 'testuser', password: 'password' })
    .expect(200)

  	token = loginRes.body.token

    const blogs = listHelper.listWithManyBlogs.map(b => ({ ...b, user: user._id }))
	await Blog.insertMany(blogs)
	user.blogs = user.blogs.concat(blogs.map(b => b._id))
	await user.save()
})


describe('tests for 4.15  -  4.23 tasks', () => {
test('4.8: Blog List Tests, step 1, all blogs are returned', async () => {
	const res = await api.get('/api/blogs')
		.expect(200)
		.expect('Content-Type', /application\/json/)
	// logger.info("body: ",res.body)
	assert.strictEqual(res.body.length, listHelper.listWithManyBlogs.length)

})

test('4.9: Blog List Tests, step 2, that the unique identifier property of the blog posts is named id', async () => {
	const res = await api.get('/api/blogs')
		.expect(200)
		.expect('Content-Type', /application\/json/)
	// logger.info("body: ",res.body)
	res.body.map((x) => assert.equal(x.hasOwnProperty('id'), true))
	//assert.strictEqual(res.body.length, listHelper.listWithManyBlogs.length)

})

test('4.10: Blog List Tests, step 3, that the unique identifier property of the blog posts is named id', async () => {
	const res = await api.post('/api/blogs')
	    .set('Authorization', `Bearer ${token}`) 
		.send(listHelper.OneBlog)

	const res2 = await api.get('/api/blogs')
		.expect(200)
		.expect('Content-Type', /application\/json/)
	// logger.info("body: ",res.body)
	assert.strictEqual(res2.body.length, listHelper.listWithManyBlogs.length + 1)
})

test('4.11*: Blog List Tests, step 4, likes property is missing from the request', async () => {
	let { likes, ...rest } = listHelper.OneBlog;
	//console.log("🚀 ~ rest:", rest)

	const res = await api.post('/api/blogs')
	.set('Authorization', `Bearer ${token}`) 
	.send(rest)

	//console.log("🚀 ~ rest status:", res.body)
	assert.equal(res.body.hasOwnProperty('likes'), true)
	assert.equal(res.body.likes, 0)

})
test('4.12*: Blog List tests, step 5, the title or url properties are missing from the request data', async () => {

	let { title, ...rest } = listHelper.OneBlog;
	const res = await api.post('/api/blogs')
			    .set('Authorization', `Bearer ${token}`) 
				.send(rest)

	assert.equal(res.status, 400)
	let { url, ...rest2 } = listHelper.OneBlog;
	const res2= await api.post('/api/blogs')
	.set('Authorization', `Bearer ${token}`) 	
	.send(rest2)

	assert.equal(res2.status, 400)
//		console.log("🚀 ~ rest:", res.status,res.body)

	

})




test.only('4.13 Blog List Expansions, step 1, deleting a single blog post resource', async () => {

const id="5a422a851b54a676234d17f7"
	const res = await api.delete(`/api/blogs/${id}`)
	.set('Authorization', `Bearer ${token}`) 
	//console.log("🚀 ~ res:", res)
	// console.log("🚀 ~ res.status:", res.status)

	assert.equal(res.status, 204)
	
	

})


test.only('4.14 Blog List Expansions, step 2, updating the information of an individual blog post', async () => {

	const id="5a422a851b54a676234d17f7"
		const res = await api.put(`/api/blogs/${id}`)
		.set('Authorization', `Bearer ${token}`) 
		.send({ likes:99 })
	//	console.log("🚀 ~ res:", res.body)
	
		assert.equal(res.status, 200)
		
		
	
	})
})	

test.only('4.15*: Blog List Expansion, step 11, to ensure adding a blog fails when Unauthorized ', async () => {

	const res = await api.post('/api/blogs')
		.send(listHelper.OneBlog)
		assert.equal(res.status, 401)
	
	})
	

after(async () => {
	await mongoose.connection.close()
})
