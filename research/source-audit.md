# India FDI data and policy checks

## Reconcile flows by publication date

[Annual inflows](../data/fdi_inflows_by_year.csv) use USD millions. The [historical net series](../data/net_fdi.csv) uses USD billions to one decimal place. The original figures preserve the inputs to the study. They span different releases. For a reconciliation, take all four values from the same RBI bulletin.

The table below uses USD millions. In *Foreign Investment Inflows*, use rows 1.1.1.1, 1.1.1.2, 1.1.2 and 1.1. The residual is published net FDI minus calculated net FDI. Subtract repatriation and outward FDI from gross inflows to get calculated net FDI.

| Fiscal year | RBI release | Gross | Repatriation | Outward FDI | Published net | Residual |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2022–23 | [18 Jan 2024, table 34](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=22362) | 71,355 | 29,349 | 14,020 | 27,986 | 0 |
| 2023–24 | [19 Feb 2025, table 34](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=23233) | 71,279 | 44,472 | 16,678 | 10,129 | 0 |
| 2024–25 | [22 May 2026, table 35](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24215) | 80,615 | 51,486 | 28,171 | 959 | +1 |
| 2025–26 | [22 May 2026, table 35](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24215) | 94,527 | 53,580 | 33,293 | 7,653 | −1 |
| 2025–26 | [25 Aug 2026, table 35](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24416) | 94,836 | 54,044 | 33,844 | 6,947 | −1 |
| 2025–26 | [25 Nov 2026, table 35](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24629) | 97,770 | 54,077 | 36,204 | 7,488 | −1 |

The last three rows are estimates for the same period. A USD 1 million residual is consistent with rounding. Keep the published net figure. Outward FDI measures investment by India after disinvestment abroad. It does not measure withdrawals by foreign owners of Indian companies.

The study’s FY2025–26 gross of 94.8 billion agrees with the August release after rounding. The other three figures agree with May. Their combined residual is −0.2 billion. The November release provides a separate comparison. Do not infer that the change across releases is new activity in the economy.

## Check the denominator

- [DPIIT, September 2026, section II.A](https://www.dpiit.gov.in/static/uploads/2026/12/b13a9cc6faaca3dfa92a212861d108c1.pdf#page=4) presents the RBI series. Gross inflows include equity, reinvested earnings and other capital. The RBI equity definition includes unincorporated bodies. The difference between gross inflows and the narrower DPIIT equity measure cannot isolate reinvested earnings.
- [Section II.B](https://www.dpiit.gov.in/static/uploads/2026/12/b13a9cc6faaca3dfa92a212861d108c1.pdf#page=5) reports DPIIT equity of 58,846 million in FY2025–26. The archived 58,850 million corresponds to 58.85 billion at lower precision. Section II.A also revises FY2023–24 gross to 71,302 million.
- [DPIIT, June 2025, annexes A and B](https://www.dpiit.gov.in/static/uploads/2025/11/4128971a6c7fd4a7653ca9e648a5f34b.pdf) supply the cumulative country and sector shares from April 2000. The Mauritius and Singapore shares sum to 48.39%. Reported source country alone cannot identify the ultimate owner.
- [DPIIT, March 2026, sections I.D and I.E](https://www.dpiit.gov.in/static/uploads/2026/06/41192ca92c1de34eb064800fbffa0379.pdf#page=2) give the full-year country and sector amounts. The [country](../data/top_countries.csv) and [sector](../data/top_sectors.csv) files retain only selected annual values. A blank field means the extract omits a value. Do not substitute zero or calculate a full-market concentration index from the selection alone.

## Distinguish announcement from commencement

| Subject | Check |
| --- | --- |
| Insurance | Parliament [passed the bill in December 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2206011&lang=1&reg=1). [DPIIT Press Note 1 of 9 February 2026](https://www.dpiit.gov.in/static/uploads/2026/02/4eddf849f19d658e3a74dc32d344b5f9.pdf) specified implementation by notification. [S.O. 2186(E), Schedule I, entry F.8](https://egazette.gov.in/WriteReadData/2026/272206.pdf#page=5) took effect on 2 May 2026. Insurance companies have a 100% automatic ceiling subject to regulatory approval and verification. LIC has a separate 20% ceiling. |
| Land-border investments | The [10 March 2026 Cabinet announcement](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2237806&lang=1&reg=3) limited the 60-day decision process to specified manufacturing activities with resident Indian majority ownership and control. [S.O. 2174(E), rule 6(a)](https://egazette.gov.in/WriteReadData/2026/272196.pdf#page=3) was signed on 1 May and took effect on publication on 2 May 2026. The [ministry’s August explanation](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2301992&lang=1&reg=48) describes eligible investor entities with non-controlling land-border ownership of up to 10%. Direct investors from those countries still require approval. Sector rules and reporting duties apply. |
| Online sales | [DPIIT Press Note 3 of 23 July 2026](https://www.dpiit.gov.in/static/uploads/2026/07/ceb0cae74fd4e83094dc6b50c3d53f92.pdf), paragraph 5.2.15.2.5, describes the inventory exception for exports of goods manufactured or produced in India. It does not extend that exception to domestic sales. |

This is a historical source check. The [sector table](../data/sector_caps.csv) summarises policy. Check the applicable notification before using a sector ceiling. A policy change cannot establish the cause of a change in annual flows.
