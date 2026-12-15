# Growth, concentration and revisions

[Calculations](../assets/robustness.js) · [Source notes](source-audit.md)

## Endpoint sensitivity

The [annual series](../data/fdi_inflows_by_year.csv) measures flows in USD millions. For a positive series $x_t$ with consecutive fiscal years, the compound annual rate $g$ solves $x_b=x_a(1+g)^{b-a}$. In percent,

$$
100g=100\left[\exp\left(\frac{\log x_b-\log x_a}{b-a}\right)-1\right].
$$

The 26 annual observations give 25 growth intervals. Total inflows in the original series have a compound annual growth rate of 13.47%. Move each endpoint by at most one fiscal year. Keep only dates present in the series and require $b>a$. The minimum and maximum over those windows are 11.85% and 13.47%.

The sample standard deviation of annual changes $100(x_t/x_{t-1}-1)$ is 35.98 percentage points. Use denominator $n-1$ for $n$ changes. One change cannot determine a sample standard deviation. The endpoint range measures sensitivity to the chosen dates. It has no coverage probability.

## What a top-ten list can establish

Use cumulative equity shares from April 2000 through June 2025. Define the Herfindahl–Hirschman index (HHI) as the sum of squared percentage shares. The scale runs up to 10,000. These shares classify flows by reported origin or sector. They do not identify ultimate owners.

Treat the printed shares $s_i$ as exact. Let $B=\sum_i s_i^2$, $r=100-\sum_i s_i$, and $c=\min_i s_i$. For a true top-ten list each omitted share is at most $c$. Set $k=\lfloor r/c\rfloor$ and $v=r-kc$. Then

$$
B\ \leq\ HHI\ \leq\ B+kc^2+v^2.
$$

**Lower bound.** With $m$ omitted categories, Cauchy–Schwarz gives a contribution of at least $r^2/m$. Equal shares attain it whenever $r/m\leq c$. If the count is unrestricted, this contribution approaches zero. For positive residual mass, $B$ is an infimum. A known finite category count would tighten it.

**Upper bound.** If two omitted shares satisfy $0<a\le b<c$, transfer $\epsilon=\min(a,c-b)$ from $a$ to $b$. The increase in their squared sum is $2\epsilon(b-a)+2\epsilon^2>0$. Repeated transfers leave $k$ full shares and at most one remainder. That allocation attains the upper bound.

| Classification | Residual share | Cap | Lower limit | Upper limit | All residual in one category |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Countries](../data/top_countries.csv) | 13.82% | 2.05% | 1,410.0650 | 1,437.5904 | 1,601.0574 |
| [Sectors](../data/top_sectors.csv) | 33.02% | 3.08% | 673.6812 | 773.4736 | 1,764.0016 |

Both pooled residuals exceed the cap. Pooling reverses the ordering of the two indices. Every permissible allocation gives a larger index by country than by sector under the stated assumptions. The categories have different definitions. The calculation does not measure market power. Inverting the endpoints in reverse order gives the effective category count $10{,}000/HHI$.

## Reconcile reported net investment

Let $G$ denote gross inflows, $R$ repatriation, $O$ outward direct investment and $N$ reported net investment. Define the discrepancy as $N-(G-R-O)$. If each printed figure rounds to the nearest unit $u$, each rounding error has magnitude at most $u/2$. The triangle inequality bounds the absolute discrepancy by $2u$. At equality all errors must attain their extreme values with the required signs.

The [historical table](../data/net_fdi.csv) reports tenths of a billion USD. For 2025–26 it gives $94.8-53.6-33.3=7.9$ against a reported 7.7. The discrepancy of −0.2 billion lies exactly on the boundary. The closed rounding intervals touch only at 7.75. This does not establish that the four figures share a release.

The [revision file](../data/fdi_revisions.csv) keeps each release together, in USD millions. The August 2026 components imply 6,948 against 6,947 reported. The November components imply 7,489 against 7,488 reported. Both discrepancies are within the two-million rounding bound. Use the published net figure in each release. A revision to the same fiscal year is not a new annual observation.
