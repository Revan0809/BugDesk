# Test checklist
Run these checks in your local environment and record the observed results. Do not mark pass before testing.

| Test | Expected result | Actual result |
|---|---|---|
| npm test | Six validator tests pass | Passed in scaffold environment; rerun locally |
| npm run build | Vite production build succeeds | Passed in scaffold environment; rerun locally |
| npm run test:api | CRUD and validation suite passes | Pending |
| Create valid issue | Issue appears and counts update | Pending |
| Submit missing/short title | Invalid input rejected | Pending |
| Edit status and priority | Updated issue and counts | Pending |
| Search and combine filters | Only relevant issues shown | Pending |
| Refresh page and restart API | Existing issues remain stored | Pending |
| Delete: cancel then confirm | Cancel preserves; confirmation removes | Pending |
| Stop backend and refresh | Error plus retry option | Pending |
| Start backend and retry | Issue list loads | Pending |
| Resize mobile browser | Controls usable, issue table scrolls | Pending |

Record bugs found, how you fixed them, and any remaining limitations below.

Scaffold verification: npm install, all six validator tests, JavaScript syntax checks, and Vite build succeeded. A live MongoDB connection and browser workflow were not verified in the scaffold environment.
