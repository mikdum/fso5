import { useState } from "react"


const NewBlog = ({onCreate }) => {

	const [newBlog, setnewBlog] = useState({ 'title': '', 'author': '', 'url': '' })

	const handleChange  = (event) => {

		const { name, value } = event.target
		setnewBlog({ ...newBlog, [name]: value })

	}
	const onSubmit = (event) =>{ 
		event.preventDefault()
		onCreate (newBlog)
		setnewBlog({ title: '', author: '', url: '' })

	}

	return (
		<form onSubmit={onSubmit}>
			<h1>create new</h1>
			<div style={{ display: "flex", flexDirection: "column" }}>
				<div>
					<label htmlFor="title">title: </label>
					<input
						name="title"
						id="title"
						value={newBlog.title}
						onChange={handleChange}
					/>
				</div>
				<div>
					<label htmlFor="author">author: </label>
					<input
						name="author"
						id="author"
						value={newBlog.author}
						onChange={handleChange}
					/>
				</div>
				<div>
					<label htmlFor="url">url: </label>
					<input
						name="url"
						id="url"
						value={newBlog.url}
						onChange={handleChange}
					/>
				</div>
			</div>
			<button
				type="submit"
				disabled={
					newBlog.author === "" || newBlog.title === "" || newBlog.url === ""
				}
			>
				create
			</button>
		</form>
	)
}
export default NewBlog