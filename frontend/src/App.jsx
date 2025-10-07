import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import Togglable from './components/Togglable'
import NewBlog from './components/NewBlog'
import Notification from "./components/Notification"

import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [blogs, setBlogsState] = useState([])
  const [message, setmessage] = useState(null)

  const setBlogs=(updatedrangeofblocks) =>{
    updatedrangeofblocks.sort((a, b) => b.likes - a.likes)
    setBlogsState(updatedrangeofblocks)
  }

  const updatemessage = (message, type) => {
    setmessage({ text: message, type: type })
    setTimeout(() => {
      setmessage(null)
    }, 5000)


  }

  const handleLogin = async (event) => {
    event.preventDefault()
    // console.log('logging in with', username, password)
    try {
      const user = await loginService.login({ username, password })
      // console.log("🚀 ~ handleLogin ~ user:", user)
      window.localStorage.setItem(
        'loggedNoteappUser', JSON.stringify(user)
      )
      blogService.setToken(user.token)
      setUser(user)
      setUsername('')
      setPassword('')
      updatemessage(`You are logged as ${user.name}`, 'success')


    } catch (err) {
      console.log(err)
      if (err.status === 500)
        updatemessage(`wrong username or password`, 'error')
      else if (err.status === 401)
        updatemessage(`wrong credentials`, 'error')

      else
        updatemessage(err.message, 'error')

    }
  }
  const loginForm = () => {

    return (
      <form onSubmit={handleLogin}>
        <div >
          <h1>login in application</h1>
          <label htmlFor="username">

            username:
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={({ target }) => setUsername(target.value)}
          />
          <label htmlFor="password" >

            password:
          </label >  <input
            id="password"
            type="password"
            value={password}
            onChange={({ target }) => setPassword(target.value)}
          />


        </div>
        <button type="submit">login</button>
      </form>
    )

  }

  const noteForm = () => {
    const textUser = !user ? 'not loggined' : user.name + " logged in"
    const logout = () => {
      window.localStorage.removeItem('loggedNoteappUser')
      blogService.setToken(null)
      setUser(null)
      updatemessage(`You are  unlogged from ${user.name}`, 'info')


    }
    const onlike = async (blog) => {
      const newArr = [...blogs]
      try {
        const found = newArr.find((element) => element.id === blog.id)
        // console.log("🚀 ~ addlike ~ found:", found)
        found.likes = blog.likes + 1

        const result = await blogService.update(found.id, found)

        setBlogs(newArr)
        if (result.status === 200) updatemessage(`Blog ${blog.title} was liked`, 'info')
      } catch (error) {
        console.error("add like error:", error);
      }

    }

    const addBlog = async (newBlog) => {
      event.preventDefault()
      try {
        const result = await blogService.create(newBlog);
        setBlogs(blogs.concat(result));
        updatemessage(`a new blog ${newBlog.title} by ${newBlog.author} added`, "success")
      } catch (error) {
        console.error("creation blog error:", error);
      }

    }


    return (<div>
      <h2>blogs</h2>
      <div>{textUser} <button onClick={logout}>logout</button>  </div><br />
      <Togglable buttonLabel="create new blog">
        <NewBlog onCreate={addBlog} />
      </Togglable>
      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} blogs={blogs} setBlogs={setBlogs} updatemessage={updatemessage} addlike={onlike} user={user
               } />
      )}

    </div>

    )
  }
  useEffect(() => {
    const loadBlogs = async () => {
      try {
        const data = await blogService.getAll();
        setBlogs(data);
      } catch (err) {
        console.error("Failed to load blogs:", err);
        updatemessage(`failed to load blogs`, 'error')
      }
    };
    loadBlogs();

  }, [])
  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedNoteappUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])


  return (
    <div>
      <Notification message={message} />
      {!user && loginForm()}
      {user && noteForm()}


    </div>
  )
}

export default App