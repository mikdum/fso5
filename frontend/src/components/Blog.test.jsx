import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'
import NewBlog from './NewBlog'
const blog = {
	title: 'Component testing is done with react-testing-library',
	author: 'author',
	url: `url not visible`,
	likes: 100,
	user:{name:"Name of user"}
	}

test('5.13: Blog List Tests, step 1', async () => {
  render(<Blog blog={blog} />)

  var element = screen.getByText('Component testing is done with react-testing-library')
  expect(element).toBeDefined()

  element = screen.getByText('author')
  expect(element).toBeDefined()

  element = screen.queryByText('url not visible')
  expect(element).not.toBeInTheDocument()

  element = screen.queryByText('100')
  expect(element).not.toBeInTheDocument()
//   screen.debug()
})
test('5.14: Blog List Tests, step 2', async () => {
	render(<Blog blog={blog} />)
	const user = userEvent.setup()
    const button = screen.getByText('view')
    await user.click(button)

  
	var element = screen.getByText('Component testing is done with react-testing-library')
	expect(element).toBeDefined()
  
	element = screen.getByText('author')
	expect(element).toBeDefined()
  
	element = screen.queryByText('url not visible')
	expect(element).toBeInTheDocument()
  
	element = screen.queryByText(100)
	expect(element).toBeInTheDocument()
  //  screen.debug()
  })
test('5.15: Blog List Tests, step 3', async () => {
	const mockHandler = vi.fn()
	render(<Blog blog={blog} blogs={[blog]} updatemessage ={ () => {}} addlike={mockHandler}/>)
	const user = userEvent.setup()
    var button = screen.getByText('view')
    await user.click(button)

    button = screen.getByText('like')
    await user.click(button)
    await user.click(button)
	expect(mockHandler.mock.calls).toHaveLength(2)
   //  screen.debug()
})

test('5.16: Blog List Tests, step 4', async () => {
	const mockHandler = vi.fn()
	render(<NewBlog onCreate ={mockHandler} />)
	screen.debug()
	
	const user = userEvent.setup()
    
	await user.type(screen.getByLabelText(`title:`), 'Test title')
	await user.type(screen.getByLabelText(`author:`), 'author')
	await user.type(screen.getByLabelText(`url:`), 'https://google.com/')

	const button = screen.getByText('create')
   
	await user.click(button)

	expect(mockHandler).toHaveBeenCalledWith({
		title: 'Test title',
		author: 'author',
		url: 'https://google.com/',
	  })
  })
  