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
  'components-sgbentogrid--bento-and-dock',
  'charts-sglinechart--default',
  'ai-command-center--workspace',
  'labs-glass-lab--lab',
  'labs-motion-lab--lab',
  'showcases-home--home',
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
    // The drawer id is instance-unique (useId): resolve it through the toggle's aria-controls.
    const navId = await toggle.getAttribute('aria-controls')
    const nav = page.locator(`[id="${navId}"]`)
    await expect(nav).toHaveClass(/open/)
    await page.waitForTimeout(400)
    const focusInDrawer = await nav.evaluate((el) => el.contains(document.activeElement))
    expect(focusInDrawer).toBe(true)
    await page.keyboard.press('Escape')
    await expect(nav).not.toHaveClass(/open/)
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
  'components-sgsurface--soft',
  'components-sgsurface--smoked',
  'components-sgsurface--reactive',
  'components-sgbentogrid--bento-and-dock',
  'charts-sglinechart--default',
  'charts-sglinechart--with-gaps',
  'charts-sglinechart--sparklines',
  'charts-sglinechart--donut',
  'charts-sglinechart--progress-rings',
  'ai-command-center--workspace',
  'ai-command-center--messages',
  'ai-command-center--tool-calls',
  'ai-command-center--prompt-input',
  'ai-command-center--token-usage',
  'effects-gallery--all',
  'labs-glass-lab--lab',
  'labs-motion-lab--lab',
  'showcases-home--home',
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
          const options = {
            runOnly: {
              type: 'tag',
              values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            },
          }
          // Storybook's a11y addon may run axe in the same page: wait for it instead of racing it.
          let result
          for (let attempt = 0; ; attempt++) {
            try {
              result = await axe.run(document, options)
              break
            } catch (error) {
              if (attempt >= 10 || !String(error).includes('already running')) throw error
              await new Promise((resolve) => setTimeout(resolve, 300))
            }
          }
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

test.describe('glass and motion in a real browser', () => {
  test('glass materials blur the backdrop and become opaque under reduced transparency', async ({
    page,
  }) => {
    await openStory(page, 'components-sgsurface--soft')
    const surface = page.locator('.sg-mat').first()
    const blurred = await surface.evaluate((el) => getComputedStyle(el).backdropFilter)
    expect(blurred).toContain('blur(')
    await page.evaluate(() => document.documentElement.classList.add('sg-reduce-transparency'))
    await expect
      .poll(() => surface.evaluate((el) => getComputedStyle(el).backdropFilter))
      .toBe('none')
  })

  test('line chart draws in over time instead of appearing at its final state', async ({
    page,
  }) => {
    // Sample from navigation (no settle delay): the entrance is front-loaded (ease-out) and short.
    await page.goto(
      '/iframe.html?id=charts-sglinechart--default&viewMode=story&globals=theme:light',
    )
    const offsets: number[] = []
    for (let i = 0; i < 20; i++) {
      offsets.push(
        await page.evaluate(() => {
          const line = document.querySelector('.sg-line-chart .line')
          return line ? parseFloat(getComputedStyle(line).strokeDashoffset) || 0 : -1
        }),
      )
      await page.waitForTimeout(50)
    }
    await expect(page.locator('.sg-line-chart')).toHaveClass(/is-drawn/)
    const seen = offsets.filter((o) => o >= 0)
    // Observed strictly between hidden (1) and drawn (0) at least once: a real transition, not a jump cut.
    expect(seen.some((o) => o > 0.005 && o < 0.995)).toBe(true)
    expect(seen[seen.length - 1]).toBeLessThan(0.005)
  })

  test('reduced motion resolves to the static profile and never hides revealed content', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openStory(page, 'showcases-home--home')
    expect(
      await page.evaluate(() => document.documentElement.classList.contains('sg-motion-static')),
    ).toBe(true)
    const hidden = await page.evaluate(
      () =>
        [...document.querySelectorAll('.sg-reveal, .sg-motion-piece')].filter(
          (el) => parseFloat(getComputedStyle(el).opacity) < 1,
        ).length,
    )
    expect(hidden).toBe(0)
  })

  test('SgDock is keyboard navigable with a single tab stop', async ({ page }) => {
    await openStory(page, 'components-sgbentogrid--bento-and-dock')
    const items = page.locator('.sg-dock .item')
    await expect(items.locator('xpath=self::*[@tabindex="0"]')).toHaveCount(1)
    await items.first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(items.nth(1)).toBeFocused()
    await page.keyboard.press('End')
    // The last item is disabled: End lands on the last enabled one.
    await expect(items.nth(4)).toBeFocused()
  })

  test('prompt input submits with Enter and the conversation grows', async ({ page }) => {
    await openStory(page, 'ai-command-center--workspace')
    const before = await page.locator('.sg-chat-message').count()
    const field = page.getByRole('textbox', { name: 'Message' })
    await field.fill('Open a change request')
    await page.keyboard.press('Enter')
    await expect(page.locator('.sg-chat-message')).toHaveCount(before + 1)
    await expect(field).toHaveValue('')
  })
})
