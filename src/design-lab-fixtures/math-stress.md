---
title: "Math stress fixture"
---

Isolated fixture exercising every math-presentation case the Journal must
handle. No real article content is involved.

## Inline forms

Inline math sits in running text: the reprojection error $e = \lVert x - \hat{x} \rVert_2$
stays on the baseline. Subscripts and superscripts: $f_x$, $f_y$, $\sigma^2$,
$x_i^{(t+1)}$. Greek characters: $\theta_x$, $\theta_y$, $\theta_z$, $\alpha$,
$\beta$, $\Gamma$, $\Omega$. Adjacent to **bold text $F_R = f_y / f_x$ inside
the bold run** and immediately against punctuation: $\lambda$, ($\mu$), "$\nu$".

The exact expression from the review: $F_R = \frac{f_y}{f_x}$ and the objective
$M(u_0, v_0, F_R, \theta_x, \theta_y, \theta_z, t_x, t_y, t_z)$.

## Display forms

A fraction:

$$
F_R = \frac{f_y}{f_x}
$$

A matrix:

$$
K = \begin{bmatrix} f & 0 & c_x \\ 0 & f & c_y \\ 0 & 0 & 1 \end{bmatrix}
$$

A multi-line aligned derivation:

$$
\begin{aligned}
r_d &= r \,(1 + k_1 r^2 + k_2 r^4 + k_3 r^6) \\
\frac{\partial r_d}{\partial r} &= 1 + 3 k_1 r^2 + 5 k_2 r^4 + 7 k_3 r^6 \\
&> 0 \quad \text{for monotone distortion}
\end{aligned}
$$

A long equation that must scroll inside its own region on narrow viewports:

$$
M(u_0, v_0, F_R, \theta_x, \theta_y, \theta_z, t_x, t_y, t_z) = \sum_{i=1}^{N} \left\lVert \pi\!\left(K(u_0, v_0, F_R)\, R(\theta_x, \theta_y, \theta_z)\, [X_i + t]\right) - x_i \right\rVert_2^2 + \lambda \sum_{j=1}^{M} \psi(r_j)
$$

## Structural placements

Math inside a list item:

- The focal ratio $F_R = f_y / f_x$ is held fixed.
- Then the update is $x_{t+1} = x_t - \eta \nabla f(x_t)$, with
  $$
  \eta = \frac{1}{L}
  $$

Math inside a plain blockquote:

> The bound $\eta < 2/L$ is tight, and $\sigma^2$ controls the noise floor.

> [!LIMITATION]
> Convergence requires $\eta < \frac{2}{L}$ — the aligned system above
> assumes monotone $r_d(r)$, which fisheye optics violate:
> $$
> \exists\, r : \frac{\partial r_d}{\partial r} \le 0
> $$

> [!QUOTE]
> "The estimator is unbiased when $\mathbb{E}[\epsilon] = 0$ and the noise is
> homoscedastic with variance $\sigma^2$."

## Legacy external equation image (case 2 — not build-time math)

The old external render service produced black-on-transparent images. This is
an image, not rendered math, and is preserved as-is:

![k1, k2, k3](https://latex.codecogs.com/svg.latex?(k_1,%20k_2,%20k_3))

## Code stays code

Math explanations may include real code — it must keep code presentation:

```python title="update.py"
x = x - eta * grad_f(x)  # not math: $ signs in strings stay literal "$x$"
```

Inline code with a dollar amount `cost = "$40"` must not become math.
