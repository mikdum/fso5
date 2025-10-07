import { Router } from 'express'
import User from '../models/user.js'
import bcrypt  from 'bcrypt'
const usersRouter = Router()

usersRouter.post('/', async (request, response) => {
  const { username, name, password } = request.body

  if (!username || !password) {
    return response.status(400).json({ error: 'username and password requeued' })
  }

  if (username.length<3) {
    return response.status(400).json({ error: 'username at least 3 symbols long' })
  }
  if (password.length<3) {
    return response.status(400).json({ error: 'password at least 3 symbols long' })
  }

  const existingUser = await User.findOne({ username })
  if (existingUser) {
    return response.status(400).json({ error: 'username must be unic' })
  }


  const saltRounds = 10
  const passwordHash = await bcrypt.hash(password, saltRounds)

  const user = new User({
    username,
    name,
    passwordHash,
  })

  const savedUser = await user.save()

  response.status(201).json(savedUser)
})

usersRouter.get('/', async (request, response) => {
  const users = await User
      .find({})
      .populate('blogs')
  response.json(users)
})

export default usersRouter