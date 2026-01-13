# Troubleshooting Guide

## Server Not Starting

If localhost isn't working, check:

1. **Dependencies installed?**
   ```bash
   npm install
   ```

2. **Port already in use?**
   - The server will try port 3001 if 3000 is busy
   - Check: http://localhost:3001

3. **Check for errors:**
   ```bash
   npm run dev
   ```
   Look for error messages in the terminal

## Common Issues

### CSV Parsing Errors

If you see errors about CSV parsing:
- Check that `input.csv` and `KPI.csv` are in the root directory
- Verify CSV files have proper headers
- Check browser console for specific error messages

### Data Not Loading

1. Check browser console (F12) for API errors
2. Verify API routes are working:
   - http://localhost:3001/api/media-data
   - http://localhost:3001/api/kpi-data

### Date Format Issues

- Input CSV uses: "01-Jun-25"
- KPI CSV uses: "01/06/25"
- The code automatically converts KPI dates to match input format

## Debug Steps

1. **Check server logs:**
   ```bash
   npm run dev
   ```

2. **Check browser console:**
   - Open DevTools (F12)
   - Look for errors in Console tab
   - Check Network tab for failed API calls

3. **Test API endpoints directly:**
   - Visit: http://localhost:3001/api/media-data
   - Visit: http://localhost:3001/api/kpi-data
   - Should return JSON data

4. **Verify CSV files exist:**
   ```bash
   ls -la input.csv KPI.csv
   ```

## Still Not Working?

1. Clear `.next` folder:
   ```bash
   rm -rf .next
   npm run dev
   ```

2. Reinstall dependencies:
   ```bash
   rm -rf node_modules
   npm install
   npm run dev
   ```

3. Check Node.js version:
   ```bash
   node --version
   ```
   Should be 18+ for Next.js 14
