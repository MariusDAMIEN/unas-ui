import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

const AXE = readFileSync('node_modules/axe-core/axe.min.js', 'utf8')

async function openStory(
  page: Page,
  id: string,
  options: { theme?: 'light' | 'dark'; density?: 'compact' | 'standard' | 'comfortable' } = {},
) {
  const globals = [
    `theme:${options.theme ?? 'light'}`,
    options.density ? `density:${options.density}` : null,
  ]
    .filter(Boolean)
    .join(',')
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=${globals}`)
  await page.waitForSelector('#storybook-root')
  await page.waitForTimeout(350)
}

const RESPONSIVE_STORIES = [
  'patterns-forms--default',
  'patterns-dashboards--default',
  'patterns-data-management--default',
  'patterns-settings--default',
  'patterns-authentication--default',
  'patterns-monitoring--default',
  'patterns-complex-states--default',
  'patterns-application-layouts--default',
  'components-sgnavrail--inline',
  'components-sgpageheader--with-actions',
  'components-sgstat--with-delta',
  'components-sgtimeline--default',
  'components-sgalert--danger',
  'components-sgemptystate--with-action',
  'components-sgdescriptionlist--two-columns',
]

test.describe('responsive layout', () => {
  for (const id of RESPONSIVE_STORIES) {
    test(`${id} has no horizontal overflow across breakpoints`, async ({ page }) => {
      await openStory(page, id)
      for (const width of [320, 375, 430, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 })
        await page.waitForTimeout(120)
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }))
        expect(
          overflow.scrollWidth,
          `${id} overflows at ${width}px (${overflow.scrollWidth} > ${overflow.innerWidth})`,
        ).toBeLessThanOrEqual(overflow.innerWidth + 1)
      }
    })
  }
})

test.describe('themes and density', () => {
  test('theme options switch the runtime theme and tokens', async ({ page }) => {
    await openStory(page, 'patterns-settings--default')
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light')
    expect(
      await page.evaluate(() => document.documentElement.classList.contains('unas-dark')),
    ).toBe(false)
    const lightBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--ground').trim(),
    )

    const themeGroup = page.getByRole('group', { name: 'Theme' })
    await themeGroup.getByRole('button', { name: 'Dark', exact: true }).click()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.classList.contains('unas-dark')))
      .toBe(true)
    const darkBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--ground').trim(),
    )
    expect(darkBg).not.toBe(lightBg)

    await themeGroup.getByRole('button', { name: 'Light', exact: true }).click()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.classList.contains('unas-dark')))
      .toBe(false)
  })

  test('density options switch runtime classes and control scale', async ({ page }) => {
    await openStory(page, 'patterns-settings--default')
    const densityGroup = page.getByRole('group', { name: 'Density' })
    await densityGroup.getByRole('button', { name: 'Compact', exact: true }).click()
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.classList.contains('sg-density-compact')),
      )
      .toBe(true)
    const compactPy = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--sg-control-py').trim(),
    )

    await densityGroup.getByRole('button', { name: 'Comfortable', exact: true }).click()
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.classList.contains('sg-density-comfortable')),
      )
      .toBe(true)
    const comfortablePy = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--sg-control-py').trim(),
    )
    expect(comfortablePy).not.toBe(compactPy)
  })
})

test.describe('keyboard and focus behavior', () => {
  test('SgAppFrame mobile drawer traps focus, closes on Escape and restores focus', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await openStory(page, 'components-sgappframe--default')
    const toggle = page.locator('.frame-toggle')
    await expect(toggle).toBeVisible()
    await toggle.click()
    await expect(page.locator('#sg-frame-nav')).toHaveClass(/open/)
    await page.waitForTimeout(400)
    const focusInDrawer = await page.evaluate(() => {
      const nav = document.querySelector('#sg-frame-nav')
      return !!nav && nav.contains(document.activeElement)
    })
    expect(focusInDrawer).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.locator('#sg-frame-nav')).not.toHaveClass(/open/)
    await expect(toggle).toBeFocused()
  })

  test('SgFact tooltip opens on focus and closes with Escape without moving focus', async ({
    page,
  }) => {
    await openStory(page, 'components-sgfact--verified')
    const fact = page.locator('button.sg-fact').first()
    await fact.focus()
    await expect(page.locator('[data-sg-fact-tip]')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-sg-fact-tip]')).toHaveCount(0)
    await expect(fact).toBeFocused()
  })

  test('PrimeVue Dialog closes on Escape and returns focus to the opener', async ({ page }) => {
    await openStory(page, 'primevue-dialog--default')
    const opener = page.getByRole('button', { name: 'Open dialog' })
    await opener.click()
    await expect(page.locator('.p-dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.p-dialog')).toBeHidden()
    await expect(opener).toBeFocused()
  })
})

const A11Y_STORIES = [
  'patterns-forms--default',
  'patterns-dashboards--default',
  'patterns-data-management--default',
  'patterns-settings--default',
  'patterns-authentication--default',
  'patterns-monitoring--default',
  'patterns-complex-states--default',
  'patterns-application-layouts--default',
  'components-sgalert--danger',
  'components-sgstat--with-delta',
  'components-sgtimeline--default',
  'components-sgpageheader--with-actions',
  'components-sgsectionheader--with-action',
  'components-sgemptystate--with-action',
  'components-sgdescriptionlist--two-columns',
  'components-sgmark--all-kinds',
  'components-sgkbd--command-palette',
  'components-sgnavrail--inline',
  'components-sgiconchip--attention',
  'components-sgfield--with-error',
  'primevue-button--primary',
  'primevue-inputtext--default',
  'primevue-select--default',
  'primevue-checkbox--checked',
  'primevue-datatable--default',
  'primevue-message--warn',
  'primevue-tag--success',
  'primevue-tabs--default',
  'primevue-accordion--default',
  'primevue-multiselect--default',
  'primevue-datepicker--default',
  'primevue-password--default',
  'primevue-slider--default',
  'primevue-inputotp--filled',
]

test.describe('automated accessibility (axe-core, WCAG 2.2 AA)', () => {
  for (const theme of ['light', 'dark'] as const) {
    for (const id of A11Y_STORIES) {
      test(`${id} [${theme}] has no axe violations`, async ({ page }) => {
        await openStory(page, id, { theme })
        await page.addScriptTag({ content: AXE })
        const violations = await page.evaluate(async () => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const axe = (window as any).axe
          const result = await axe.run(document, {
            runOnly: {
              type: 'tag',
              values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            },
          })
          return result.violations.map(
            (v: { id: string; impact: string; nodes: { target: string[] }[] }) => ({
              id: v.id,
              impact: v.impact,
              targets: v.nodes.map((n) => n.target.join(' ')),
            }),
          )
        })
        expect(violations).toEqual([])
      })
    }
  }
})
