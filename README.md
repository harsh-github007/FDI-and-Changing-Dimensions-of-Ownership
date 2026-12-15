# FDI and Changing Dimensions of Ownership

[![Tests](https://github.com/harsh-github007/FDI-and-Changing-Dimensions-of-Ownership/actions/workflows/tests.yml/badge.svg)](https://github.com/harsh-github007/FDI-and-Changing-Dimensions-of-Ownership/actions/workflows/tests.yml)

**How much foreign direct investment (FDI) did India receive in 2025–26?** In November 2026, the Reserve Bank of India (RBI) reported net FDI of USD 7,488 million. This was **USD 541 million more** than its August estimate for the same fiscal year.

[Dashboard](https://harsh-github007.github.io/FDI-and-Changing-Dimensions-of-Ownership/) · [Springer paper](research/fdi-and-changing-dimensions-of-ownership.pdf) · [LaTeX source](research/fdi-and-changing-dimensions-of-ownership.tex) · [Source checks](research/source-audit.md) · [Methods](research/mathematics.md)

![Indian FDI flows and ownership limits](assets/screenshot.png)

## Check the effect of a revision

Select **Revisions** in the dashboard. Use [figures from the same bulletin](data/fdi_revisions.csv) for each calculation. All amounts in this table are in USD millions.

| RBI bulletin | Gross inflows | Repatriation | Outward FDI | Calculated net | Published net |
| --- | ---: | ---: | ---: | ---: | ---: |
| [August 2026](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24416) | 94,836 | 54,044 | 33,844 | 6,948 | 6,947 |
| [November 2026](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24629) | 97,770 | 54,077 | 36,204 | 7,489 | 7,488 |

To calculate net FDI, subtract repatriation and outward FDI from gross inflows. In each bulletin, the result exceeds the published value by USD 1 million. Rounding can explain this difference. Use the published value.

The [historical net series](data/net_fdi.csv) keeps the original study figures in USD billions. For 2025–26, the components imply 7.9 billion, but the table reports 7.7 billion. The gross figure matches the August release. The other figures match the [May release](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24215).

## Test the choice of years

Start a local server in the project directory. The page reads [investment data](data/) and [survey counts](survey/) from CSV files. It uses a local copy of [Chart.js](https://www.chartjs.org/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

1. Open the [sensitivity analysis](http://127.0.0.1:8000/#sensitivity).
2. Select **Growth**.
3. Set **Annual series** to **Total inflows**.
4. Check the compound annual growth rate of **13.47%** for 2000–01 through 2025–26.
5. Set **First fiscal year** to **2001-02**.
6. Set **Last fiscal year** to **2024-25**.
7. Compare the new rate of **11.85%** with the first result.
8. Select **Export CSV**.

The [annual series](data/fdi_inflows_by_year.csv) has 26 observations and 25 growth intervals. The [calculation](assets/robustness.js) moves each endpoint by up to one year. The range shows how much the growth rate depends on the dates. It cannot predict future growth.

## Measure concentration

Select **Concentration** to compare source countries and sectors. The ten largest groups account for only part of equity inflows from April 2000 through June 2025. The Herfindahl–Hirschman index (HHI) sums the squares of percentage shares.

| Group | Top three | Top ten | Approximate HHI bounds |
| --- | ---: | ---: | ---: |
| [Source countries](data/top_countries.csv) | 58.59% | 86.18% | 1,410.07–1,437.59 |
| [Sectors](data/top_sectors.csv) | 38.31% | 66.98% | 673.68–773.47 |

The lower limit spreads the remaining share across many small groups. The upper limit assumes that no omitted group exceeds the tenth largest group. Both calculations use the printed shares. Blank annual entries indicate missing data.

The index is higher for countries under every permissible split. A single “other” group would reverse the ranking. It would also exceed the size of the tenth largest group in each list.

Mauritius and Singapore account for 48.39% of recorded equity inflows. The source country alone cannot identify the ultimate owner.

## Check ownership rules

The [sector table](data/sector_caps.csv) covers 37 sectors. The [timeline](data/policy_timeline.csv) starts in 1991. Check the effective date and conditions for each rule.

- The [March 2026 announcement](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2237806&lang=1&reg=3) limited the 60-day review to specified manufacturing activities. It required resident Indian majority ownership and control.
- The [2 May notification](https://egazette.gov.in/WriteReadData/2026/272196.pdf#page=3) changed the treatment of indirect ownership from countries that share a land border with India. The [ministry explains the 10% threshold](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2301992&lang=1&reg=48) for eligible investors. Direct investors from those countries still need approval.
- The [insurance notification](https://egazette.gov.in/WriteReadData/2026/272206.pdf#page=5) took effect on 2 May 2026. It set a 100% ceiling for insurance companies, subject to regulatory conditions. The Life Insurance Corporation of India has a separate 20% ceiling.

## Interpret the survey

One hundred employees of multinational companies in India rated 14 statements on a five-point scale. Of these employees, 71 agreed that FDI improves competitiveness. Another question found that 75 agreed that FDI displaces local businesses.

At least **46** employees agreed with both statements because 71 + 75 − 100 = 46. At most **71** agreed with both. The [counts](survey/survey_counts.csv) do not identify individual answers across questions.

The [survey results](survey/results.md) give 95% Wilson intervals for agreement. Exact sign tests exclude neutral answers. The Holm adjustment covers all 14 tests. The survey measures employee opinions and cannot establish economic effects.

![Responses to all 14 survey statements](survey/figures/likert.png)

## Reproduce the analysis

Run the tests from the project directory in a second terminal with Node.js 22 and npm.

```sh
npm test
```

Use Python 3 with pandas and Matplotlib to run the [survey analysis](survey/analyze.py) and redraw the paper figures. These commands replace the generated files.

```sh
python3 survey/analyze.py
python3 research/figures/make_figures.py
```

Build the paper with TeX Live and latexmk.

```sh
cd research
latexmk -pdf fdi-and-changing-dimensions-of-ownership.tex
```
