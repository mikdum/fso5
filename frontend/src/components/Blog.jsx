import { useState } from "react"
import blogService from '../services/blogs'


const Blog = ({ blog, blogs, setBlogs, updatemessage,addlike,user}) => {

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5
  }
  const onLike = () => addlike(blog)
  const removeVisible=user? blog.user.username===user.username: false
  
// console.log('blog.user.username',blog.user)
// console.log(user.username)
// console.log(removeVisible)
  const removeBlog = async () => {
    if (window.confirm(`Do you realy want to delete the blog? ${blog.title} by ${blog.author}`)) {
      try {
        const filtered = blogs.filter((element) => element.id !== blog.id);
        // console.log("🚀 ~ removeBlog ~ found:", filtered)

        const result = await blogService.deleteBlog(blog.id)
        console.log("🚀 ~ removeBlog ~ result:", result)
        setBlogs(filtered)
        if (result === 204) updatemessage(`Blog ${blog.title} was deleted`, 'info')
      } catch (error) {
        console.error("deleting blog error:", error);
      }


    }

  }



  const [visible, setVisible] = useState(false);
  return (<div style={blogStyle} className='blog'>

    <div className="blog-header">
      <span className="blog-title">{blog.title}
      </span>
      <span className="blog-author">
        {blog.author}
      </span>
      <button onClick={() => setVisible(!visible)}>
        {visible ? "hide" : "view"}
      </button>
    </div>
    {visible && <div className="blog-body">
      <div className="blog-url">{blog.url}</div>
      <div >likes: <span className="blog-likes"> {blog.likes}   </span>  <button onClick={() => onLike(blog)}>
        like
      </button>
      </div>
      <div>{blog.user.name}</div>
      {removeVisible&&<button onClick={removeBlog}>
        remove
      </button>}
    </div>}

  </div>)

}

export default Blog