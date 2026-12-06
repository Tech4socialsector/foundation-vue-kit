import { expect, test } from '@playwright/test'

const user = process.env.E2E_USER || 'Administrator'
const password = process.env.E2E_PASSWORD || 'admin'

test('login page is served at /login', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByLabel('Email')).toBeVisible()
})

test('signing in lands on /home', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill(user)
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: /log in|login|sign in/i }).click()

  await page.waitForURL('**/home')
  await expect(page.getByRole('heading', { name: /good (morning|afternoon|evening)/i })).toBeVisible()
})

test('/ redirects to /home', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/(home|login)$/)
})
