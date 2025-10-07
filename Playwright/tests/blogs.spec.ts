import { test, expect } from '@playwright/test'
import helper from '../utils/helper.js'

const newTestUser = {
  name: 'Test user Playwright',
  password: '12345',
  username: 'testuserPlaywright'

}
const anotherTestUser = {
  name: 'anotheruser Playwright',
  password: '12345',
  username: 'anotherTestUser'

}
const newBlog = {
  title: 'Testing of blog creation',
  author: 'testuserPlaywright',
  url: 'https://google.com'
}



test.beforeEach(async ({ page, request }) => {
  await request.post('http://localhost:3001/api/testing/reset')
  const res = await request.post('http://localhost:3001/api/users', {
    data: newTestUser
  })

  const res2 = await request.post('http://localhost:3001/api/users', {
    data: anotherTestUser
  })

  await page.goto('http://localhost:5173')
  await request.post('http://localhost:3001/api/testing/testmanyBlogs')

})
test.describe('5.17: Blog List End To End Testing, step 1', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173')
  })

  test('Login form is shown', async ({ page }) => {
    await page.goto('http://localhost:5173')
    const locator = page.getByText('login in application')
    await expect(locator).toBeVisible()

  })
})


test.describe('5.18: Blog List End To End Testing, step 2', () => {


  test('succeeds with correct credentials', async ({ page }) => {

    await page.getByLabel('username:').fill(newTestUser.username)
    await page.getByLabel('password:').fill(newTestUser.password)
    await page.getByRole('button', { name: 'login' }).click()

    await expect(page.getByText('You are logged as Test User')).toBeVisible()    // ...
  })

  test('login fails with wrong password', async ({ page }) => {

    await page.getByLabel('username:').fill('mluukkai')
    await page.getByLabel('password:').fill('wrong')
    await page.getByRole('button', { name: 'login' }).click()

    await expect(page.getByText('wrong credentials')).toBeVisible()
  })
})


test.describe('new blog can be: ', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173')

    await page.getByLabel('username:').fill(newTestUser.username)
    await page.getByLabel('password:').fill(newTestUser.password)
    await page.getByRole('button', { name: 'login' }).click()

    await page.getByRole('button', { name: 'create new blog' }).click()
    await page.getByLabel('title:').fill(newBlog.title)
    await page.getByLabel('author:').fill(newBlog.author)
    await page.getByLabel('url:').fill(newBlog.url)
    await page.getByRole('button', { name: 'create' }).click()


  })
  test('5.19: Blog List End To End Testing, step 3 a new blog can be created', async ({ page }) => {
    await expect(page.getByText(`a new blog ${newBlog.title} by ${newBlog.author} added`)).toBeVisible()

  })
  test('5.20: Blog List End To End Testing, step 4, Do a test that makes sure the blog can be liked.', async ({ page }) => {


    const blog = page
      .locator('.blog')
      .filter({
        has: page.locator('.blog-title', { hasText: newBlog.title }),
      })
      .first()

    const body = blog.locator('.blog-body')
    if (!(await body.isVisible())) {
      await blog.getByRole('button', { name: 'view' }).click()
      await expect(body).toBeVisible()
    }

    const likes = blog.locator('.blog-likes')
    const before = await likes.evaluate(el => parseInt(el.textContent))

    await blog.getByRole('button', { name: 'like' }).click()

    const expected = before + 1
    await expect(likes).toHaveText(expected.toString())
  })

  test('5.21: Blog List End To End Testing, step 5. A test that ensures that the user who added the blog can delete the blog', async ({ page }) => {

    const blog = page
      .locator('.blog')
      .filter({
        has: page.locator('.blog-title', { hasText: newBlog.title }),
      })
      .first()

    const body = blog.locator('.blog-body')
    await blog.getByRole('button', { name: 'view' }).click()
    await expect(body).toBeVisible()


    const removeBtn = blog.getByRole('button', { name: 'remove' })
    console.log("🚀 ~ removeBtn:", removeBtn)


    page.once('dialog', async d => {
      console.log('Dialog:', d.type(), d.message());
      await d.accept();
    });

    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      removeBtn.click(),
    ])
    await expect(blog).toBeHidden()



  })

  test('5.22: Blog List End To End Testing, step 6, only the user who added the blog sees the blog\'s delete button', async ({ page }) => {


    await page.getByRole('button', { name: 'logout' }).click()
    await page.getByLabel('username:').fill(anotherTestUser.username)
    await page.getByLabel('password:').fill(anotherTestUser.password)
    await page.getByRole('button', { name: 'login' }).click()


    const blog = page
      .locator('.blog')
      .filter({
        has: page.locator('.blog-title', { hasText: newBlog.title }),
      })
      .first()

    const body = blog.locator('.blog-body')
    await blog.getByRole('button', { name: 'view' }).click()
    await expect(body).toBeVisible()


    const removeBtn = blog.getByRole('button', { name: 'remove' })
    await expect(removeBtn).toBeHidden()



  })
  test.setTimeout(60_000); 
  test('5.23: Blog List End To End Testing, step 7, a test that ensures that the blogs are arranged in the order according to the likes, the blog with the most likes first', async ({ page, request }) => {
    const raw = await page.evaluate(() => localStorage.getItem('loggedNoteappUser'))
    const user = JSON.parse(raw)


    for (const newObject of helper.listWithManyBlogs) {
      const resp = await request.post('http://localhost:3001/api/blogs', {
        data: newObject,
        headers: { Authorization: `Bearer ${user.token}` },
      })
  //  /   expect(resp.ok()).toBeTruthy()
    }

    await page.reload()
    const cards = page.locator('.blog')
    await expect(cards).toHaveCount(helper.listWithManyBlogs.length+1, { timeout: 15000 })



 


    const blog = page.locator('.blog').first()
    await blog.getByRole('button', { name: 'view'}).click()
    const likes = blog.locator('.blog-likes')

    const firstLikeOnForm = await likes.evaluate(el => parseInt(el.textContent))
    console.log("🚀 ~ before:", firstLikeOnForm)

    const maxLikes=Math.max(...helper.listWithManyBlogs.map(o => o.likes))
    console.log("🚀 ~ maxLikes:", maxLikes)

    expect(firstLikeOnForm).toBe(maxLikes)

    


     })

 
})

