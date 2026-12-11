# New PVsyst logo and button name

## What changes
- The PVsyst study report uses the new uploaded logo (ACTES / دراسة الأداء السنوي) instead of the current PVsyst logo, on the cover page and in the small header of every page.
- The button «دراسة PVsyst» becomes «دراسة الأداء السنوي» wherever the customer or user sees it: the study buttons after the quote, the study window title, the customer studies list, and the opened file window title.
- The downloaded file name becomes `<name>_دراسة_الأداء_السنوي.pdf`.

## Not changed
- The study calculations, the staff reports filters, and the n8n bot tab label «PVsyst».

## Technical details
- Convert the upload to PNG base64 (resized to ~800px wide, trimmed white margins) and replace `PVSYST_LOGO_B64` in `src/lib/report-assets/pvsyst-logo.ts`; sizing in `pvsyst-pdf.ts` already follows the image aspect ratio. The header copy (70pt wide) may grow slightly so the wider logo stays readable.
- Update labels in `src/components/UserReports.tsx` (lines with «دراسة PVsyst» and `CUST_STUDIES`).
- Verify by generating a report in the preview and checking the PDF pages.
