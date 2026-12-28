PAOD web app
============
The app is a static page. R runs in the visitor's browser (webR), so no server is needed.

Files
  index.html, app.css, app.js   the page
  r/app.R                       file reading, data check, exploration charts, downloads
  r/paod.R and the data files   copy of your package (do not edit by hand)
  update_package.R              refreshes that copy after you change the package

Update after a package change (run in the website folder):
  Rscript apps/paod/update_package.R "path/to/PAOD"
Then commit and push. If you add a new exported function or change arguments,
check the Functions step in app.js as well.

Test on your own computer before pushing (a double-click on index.html will not work):
  python3 -m http.server 8000
and open http://localhost:8000/apps/paod/
