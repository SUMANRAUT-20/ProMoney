# Formatters fix (2026-12-02)
The final pack missed these two files because they are
identical to main (so they fell out of the diff) - but a
PC that applied the FX pack has the FX versions, which
import the deleted fx.js. These are the clean versions.
Extract at the repo root, restart the frontend.
