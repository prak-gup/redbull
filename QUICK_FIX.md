# Quick Fix Guide

If the app stopped working, try these steps:

## 1. Restart the Dev Server

```bash
# Stop any running servers (Ctrl+C)
# Then restart:
npm run dev
```

## 2. Check What Port It's Running On

The server might be on port 3001 instead of 3000:
- http://localhost:3000
- http://localhost:3001

## 3. Check Browser Console

Press F12 in your browser and check:
- **Console tab**: Look for red error messages
- **Network tab**: Check if API calls are failing (red entries)

## 4. Test API Endpoints Directly

Open these URLs in your browser:
- http://localhost:3001/api/health (should show file status)
- http://localhost:3001/api/media-data (should return JSON)
- http://localhost:3001/api/kpi-data (should return JSON)

## 5. Clear Browser Cache

- Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
- Or clear browser cache completely

## 6. Check Server Terminal

Look at the terminal where `npm run dev` is running for:
- Error messages
- File not found errors
- Parsing errors

## 7. Verify CSV Files

Make sure these files exist in the project root:
```bash
ls -la input.csv KPI.csv
```

## 8. Rebuild

If nothing works:
```bash
rm -rf .next
npm run dev
```

## Common Issues

### "Failed to load media data"
- Check that `input.csv` exists
- Check file permissions
- Verify CSV is not corrupted

### "Failed to load KPI data"
- Check that `KPI.csv` exists
- Verify date format matches

### Blank Screen
- Check browser console (F12)
- Check Network tab for failed API calls
- Verify server is running

### Port Already in Use
- Kill the process: `lsof -ti:3000 | xargs kill -9`
- Or use the port shown in terminal (usually 3001)
