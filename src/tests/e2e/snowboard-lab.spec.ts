import { expect, test } from '@playwright/test'

test.describe('SNOWBOARD LAB end-to-end flows', () => {
  test('homepage -> simulator controls, camera switching, and reset', async ({
    page,
    isMobile,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => consoleErrors.push(err.message))

    // 1. Open homepage
    await page.goto('/')
    await expect(
      page.getByRole('heading', {
        name: /Understand snowboard edge control, balance, and movement visually/i,
      })
    ).toBeVisible()

    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    )
    expect(homeOverflow).toBe(false)

    // 2. Navigate to simulator
    await page.getByRole('link', { name: 'Open Interactive Simulator' }).click()
    await expect(
      page.getByRole('heading', { name: 'Interactive Snowboard Simulator' })
    ).toBeVisible({ timeout: 15_000 })
    await expect(page.getByTestId('three-scene-container')).toBeVisible()

    // 3. Change edge angle
    await page.getByLabel(/Edge Angle/i).fill('32')
    await expect(page.getByTestId('readout-panel')).toContainText('heel 32.0°')

    // 4. Change pressure distribution
    await page.getByLabel(/Front Foot Pressure/i).fill('74')
    await expect(page.getByText('Rear Foot Pressure (auto): 26%')).toBeVisible()

    // 5. Switch all three camera views & verify parameters are preserved
    if (isMobile) {
      await page.getByRole('button', { name: 'Side', exact: true }).click()
      await expect(page.getByTestId('camera-view-side')).toBeVisible()

      await page.getByRole('button', { name: 'Top', exact: true }).click()
      await expect(page.getByTestId('camera-view-top')).toBeVisible()

      await page.getByRole('button', { name: 'Front', exact: true }).click()
      await expect(page.getByTestId('camera-view-front')).toBeVisible()
    } else {
      await page.getByRole('button', { name: 'Front View', exact: true }).click()
      await expect(page.getByTestId('camera-view-front')).toBeVisible()

      await page.getByRole('button', { name: 'Side View', exact: true }).click()
      await expect(page.getByTestId('camera-view-side')).toBeVisible()

      await page.getByRole('button', { name: 'Top View', exact: true }).click()
      await expect(page.getByTestId('camera-view-top')).toBeVisible()

      await page.getByRole('button', { name: 'Three-View Comparison', exact: true }).click()
      await expect(page.getByTestId('camera-view-front')).toBeVisible()
      await expect(page.getByTestId('camera-view-side')).toBeVisible()
      await expect(page.getByTestId('camera-view-top')).toBeVisible()
    }
    await expect(page.getByTestId('readout-panel')).toContainText('heel 32.0°')

    // 6. Reset simulation
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    await expect(page.getByTestId('readout-panel')).toContainText('heel 18.0°')
    await expect(page.getByText('Rear Foot Pressure (auto): 50%')).toBeVisible()

    const simOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    )
    expect(simOverflow).toBe(false)

    expect(consoleErrors).toEqual([])
  })

  test('heel-side falling leaf lesson playback, comparison, and practice lab', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => consoleErrors.push(err.message))

    // Start & pause Heel-side Falling Leaf animation
    await page.goto('/#/lessons/heel-falling-leaf')
    await expect(
      page.getByRole('heading', { name: /Lesson 4: Heel-side Falling Leaf/i })
    ).toBeVisible()

    await page.getByRole('button', { name: 'Play animation' }).click()
    await page.waitForTimeout(500)
    await page.getByRole('button', { name: 'Pause animation' }).click()

    const timeText = await page.getByTestId('motion-timeline').innerText()
    expect(timeText).not.toContain('0.0s / 14.0s')

    // Visit Comparison & Practice Lab
    await page.goto('/#/comparison')
    await expect(page.getByRole('heading', { name: 'Motion Comparison' })).toBeVisible()

    await page.goto('/#/practice')
    await expect(page.getByRole('heading', { name: 'Practice Lab' })).toBeVisible()

    expect(consoleErrors).toEqual([])
  })

  test('switches language to Traditional Chinese across pages without layout overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => consoleErrors.push(err.message))

    await page.goto('/')
    await page.getByRole('button', { name: '繁中', exact: true }).click()

    await expect(
      page.getByRole('heading', {
        name: /以視覺化方式理解單板鋼刃控制、身體平衡與移動軌跡/i,
      })
    ).toBeVisible()

    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    )
    expect(homeOverflow).toBe(false)

    await page.getByRole('link', { name: '開啟互動模擬器' }).click()
    await expect(
      page.getByRole('heading', { name: '互動單板模擬器' })
    ).toBeVisible({ timeout: 15_000 })
    await expect(page.getByTestId('readout-panel')).toContainText('跟刃 18.0°')

    await page.goto('/#/lessons/heel-falling-leaf')
    await expect(
      page.getByRole('heading', { name: /課程 4: 腳跟側落葉飄/i })
    ).toBeVisible({ timeout: 15_000 })

    await page.goto('/#/comparison')
    await expect(page.getByRole('heading', { name: '動作比較分析' })).toBeVisible()

    await page.goto('/#/practice')
    await expect(page.getByRole('heading', { name: '練習實驗室' })).toBeVisible()

    expect(consoleErrors).toEqual([])
  })

  test('renders live 2D kinematic fallback when WebGL is disabled in browser', async ({
    page,
    isMobile,
  }) => {
    await page.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ): RenderingContext | null {
        if (type.includes('webgl')) return null
        return origGetContext.apply(this, [type, ...(args as [unknown])])
      } as typeof origGetContext
    })

    await page.goto('/#/lessons/heel-edge')
    await expect(page.getByTestId('webgl-fallback-front')).toBeVisible({ timeout: 15_000 })

    // Verify SVG overlays are positioned (not left at initial 10, 40)
    const transform = await page
      .getByTestId('camera-view-front')
      .locator('.pressure-overlay g')
      .first()
      .getAttribute('transform')
    expect(transform).not.toBe('translate(10, 40)')

    if (isMobile) {
      await page.getByRole('button', { name: 'Side', exact: true }).click()
      await expect(page.getByTestId('webgl-fallback-side')).toBeVisible()
      await page.getByRole('button', { name: 'Top', exact: true }).click()
      await expect(page.getByTestId('webgl-fallback-top')).toBeVisible()
    } else {
      await expect(page.getByTestId('webgl-fallback-side')).toBeVisible()
      await expect(page.getByTestId('webgl-fallback-top')).toBeVisible()
    }
  })
})
