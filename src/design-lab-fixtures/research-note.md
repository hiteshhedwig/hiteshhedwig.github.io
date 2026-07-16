---
title: "Reading notes: model-free distortion correction"
bibliography: design-lab-demo.bib
---

Camera calibration is usually presented as a solved problem, but the standard
recipe quietly assumes a parametric distortion model. This note collects what
breaks when that assumption fails, and what a model-free correction buys you
in practice [@lopez2024singleimage].

## Where the classical recipe strains

Zhang's method [@zhang2000flexible] estimates intrinsics from several views of
a planar target. Its distortion handling fits low-order radial polynomials —
compact, stable, and wrong for fisheye-adjacent optics. The residual error is
not noise; it is structure the model cannot express.[^model]

> [!INSIGHT]
> The interesting failure is not *large* distortion — it is distortion whose
> shape lies outside the polynomial family. More parameters do not fix a
> wrong basis; they hide it. The estimate $\hat{r}(r_d)$ needs to be free of
> the basis, not just flexible within it.

> [!METHOD]
> The model-free approach estimates a dense displacement field directly and
> only afterwards fits whatever compact representation downstream code needs:
>
> $$
> \hat{\mathbf{x}}_u = \mathbf{x}_d + \mathbf{D}(\mathbf{x}_d), \qquad
> \mathbf{D} = \arg\min_{\mathbf{D}} \sum_i \left\lVert \pi\!\left(K [R\,|\,t]\, \mathbf{X}_i\right) - (\mathbf{x}_i + \mathbf{D}(\mathbf{x}_i)) \right\rVert^2
> $$
>
> Fitting the field, not the polynomial, is what removes the basis assumption.

> [!QUESTION]
> How does the dense field behave with a *single* image of a sparse target?
> The paper's dense-target requirement may be the real constraint in robotics
> use, where calibration targets are small and far away.

> [!LIMITATION]
> Everything here assumes a static camera and a planar target. Rolling-shutter
> interaction with the dense field is untested, and the method inherits the
> usual scale ambiguity between distortion magnitude and homography scale.

> [!QUOTE]
> “The proposed method outperforms conventional parametric calibration in the
> presence of severe, non-polynomial distortion.” [@lopez2024singleimage, p. 7]

> [!EVIDENCE]
> On the fisheye split, reprojection error drops from $0.41\,\text{px}$ to
> $0.12\,\text{px}$ while Zhang's baseline [@zhang2000flexible] plateaus —
> consistent with a basis problem rather than an optimization problem.

> [!THOUGHT]
> The same argument structure applies to sensor models generally — the Kalman
> filter's linear-Gaussian assumptions [@kalman1960new] fail the same way
> polynomial distortion does: gracefully in the middle, badly at the edges.

## A comparison worth keeping

| Property | Parametric (Zhang) | Model-free |
|---|---|---|
| Distortion basis | low-order radial polynomial | dense displacement field |
| Single-image capable | no (multiple views) | yes, with a dense target |
| Severe fisheye error | plateaus ≈ 0.4 px | ≈ 0.1 px |
| Downstream compatibility | native everywhere | needs refit step |
| Failure mode | wrong basis, hidden | data-starved regions, visible |

The inline form $K = \begin{bmatrix} f & 0 & c_x \\ 0 & f & c_y \\ 0 & 0 & 1 \end{bmatrix}$
stays the same in both pipelines; only the path to it changes.

## What I take from this

Basis-free estimation costs data and buys honesty. For lab rigs with dense
targets it is close to free; for field calibration the classical method still
wins on practicality. The gradient-descent analogy from backpropagation
[@rumelhart1986learning] holds: optimize in the space where the error actually
lives.[^grad]

[^model]: "Wrong" in the approximation-theoretic sense: the target function is
not in the span of the basis, so residuals are biased, not just noisy.

[^grad]: See the backpropagation prototype article for the longer version of
this argument.
