---
title: "Design-lab fixture: figure, equation and citation capabilities"
bibliography: design-lab-demo.bib
---

The section above is the real article, rendered untouched. Everything below
this line is an isolated design-lab fixture demonstrating capabilities the
legacy article predates — captioned figures, breakout widths, build-time
equations and citations [@lopez2024singleimage].

## Captioned figure (normal width)

![Hand-drawn activation functions from the backpropagation article](/images/design-lab/journal/backprop-hero-provisional.webp "A captioned figure: the Markdown title slot becomes the caption — the same convention Research OS exports use.")

## Wide figure

> [!FIGURE] wide
> ![Feedforward network diagram, provisional design-lab asset](/images/design-lab/journal/feedforward-provisional.png)
> Wide figures break out of the prose measure but stay inside the article
> column — for diagrams whose labels need the room.
> Source: backpropagation article asset, design-lab copy.

## Full-width figure

> [!FIGURE] full
> ![Activation function grid at full canvas width](/images/design-lab/journal/backprop-hero-provisional.webp)
> Full figures take the whole article canvas, crossing under the contents
> rail — reserved for major comparisons.

## Equations replace the dead image services

The legacy article hot-linked its equations. Built statically, the intrinsic
matrix with the distortion-scale constraint $FR = f_y / f_x$ reads:

$$
K \;=\; \begin{bmatrix} f & 0 & c_x \\ 0 & f \cdot FR & c_y \\ 0 & 0 & 1 \end{bmatrix},
\qquad
M(u_0, v_0, FR, \theta_x, \theta_y, \theta_z, t_x, t_y, t_z)
$$

Citations resolve at build time against a `.bib` file — Zhang's baseline
[@zhang2000flexible] and the reviewed paper [@lopez2024singleimage, p. 7]
both link into the generated references below, and an unknown key fails the
build loudly instead of silently.
