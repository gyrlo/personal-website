---
title: "Is My Electricity Bill Justified? "
description: >-
  An investigation into rising electricity bills using historical consumption,
  tariff and weather data, evolving into a privacy-first household energy
  analysis tool.
draft: false
published: 2026-12-25
updated: 2026-12-25
status: active
language: en
tags:
  - experiment
  - weekend project
  - building
cover: /media/01-cover.png
coverAlt: anomaly
---
## From suspicion to investigation

An unexpectedly high electricity bill raised a straightforward question: was I consuming more electricity, were prices increasing, or was something wrong with the billing?

The amount paid alone could not answer this. Electricity expenditure depends on consumption, tariffs, daytime and nighttime usage, weather conditions and billing-period duration.

Rather than relying on intuition, I decided to investigate.

## Reconstructing the evidence

![02-consumption.png](/media/02-consumption.png)

Using electronic invoices, payment records and a paper invoice, I reconstructed two years of electricity billing history.

I developed Python scripts to extract and standardize consumption, meter readings, tariffs and expenditure, while checking for arithmetic discrepancies, duplicate invoices and missing records.

Historical weather data was incorporated to account for seasonal heating and cooling requirements. Missing consumption values were kept distinct from directly observed measurements.

The analysis separated three important factors: electricity prices, consumption changes and weather-related effects.

## What the data revealed

![03-december-assessment.png](/media/03-december-assessment.png)

Across nine directly comparable year-over-year billing periods, changes in consumption actually reduced expenditure. Higher effective electricity prices accounted for the overall increase across those periods.

December, however, stood out: the bill was approximately 33% higher than a year earlier.

During the corresponding billing period, heating degree days — an indicator of weather-related heating requirements — had increased by approximately 63%.

To investigate further, I developed a statistical model estimating household electricity consumption from billing-period duration and outdoor temperatures.

The model predicted December consumption of approximately 635 kWh, with an estimated 95% prediction interval of 526–745 kWh.

Although actual December meter readings were unavailable, consumption inferred from the invoice amount and assumed tariffs fell within this range.

The evidence did not establish that the invoice was correct, but it provided a plausible explanation for the increase. My initial suspicion of overbilling was not supported by the available data.

## Beyond billing verification

The investigation revealed opportunities beyond detecting anomalies.

Historical invoices can help characterize a household's energy consumption: its estimated daily baseline, sensitivity to heating and cooling requirements, daytime and nighttime consumption distribution, and potential savings.

This led to the development of a broader household energy analysis tool, organized around four functions:

- **Verify:** identify billing discrepancies and unusual consumption.
- **Understand:** explain changes in expenditure and consumption.
- **Optimize:** estimate potential savings through consumption and tariff adjustments.
- **Compare:** benchmark household energy profiles against historical performance and, eventually, comparable households.

The objective is to provide practical value regardless of whether a billing anomaly exists.

## Privacy and collective intelligence

The application is designed around local processing. Original invoices, customer identifiers and meter readings should remain on the user's device, without mandatory registration or data submission.

Voluntary contributions of minimized statistical information could eventually support anonymous household benchmarking and independent research into residential electricity consumption.

The methodology remains a proof of concept. Representative household datasets, reliable invoice imports and further statistical validation are necessary before broader conclusions can be drawn.

## Conclusion

The investigation did not confirm the hypothesis that motivated it. Instead, it demonstrated the value of systematically challenging assumptions with evidence.

What began as a personal billing investigation evolved into a potential public-interest tool.

The objective is simple: households should understand not only how much they pay for electricity, but why they pay that amount, whether it is consistent with the available evidence, and what they can realistically do to reduce it.