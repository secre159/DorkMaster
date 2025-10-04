# DorkMaster - Advanced Search Tool

A modern, responsive web application for performing Google dorking and advanced search queries. Built by **Secre** for ethical security research, bug bounty hunters, and penetration testers.

## 🚀 Features

- **Modern UI**: Clean, dark-themed interface with responsive design
- **Predefined Dorks**: Quick-access buttons for common dorking queries
- **Advanced Options**: Configurable search parameters (results per page, safe search, date filters)
- **Real-time Search**: Fast API-powered search with pagination
- **Export Results**: Download search results in JSON or CSV format
- **Keyboard Shortcuts**: Ctrl+Enter to search, Escape to close modals
- **Security Focused**: Built with XSS protection and input sanitization

## 📋 Prerequisites

- Web server (Apache/Nginx) or local development environment (XAMPP, WAMP, etc.)
- RapidAPI account and subscription to a search API
- Modern web browser with JavaScript enabled

## 🛠️ Installation

1. **Clone/Download the project** to your web server directory
2. **Sign up for RapidAPI** at [https://rapidapi.com/](https://rapidapi.com/)
3. **Subscribe to a search API** (recommended options):
   - [Google Search API](https://rapidapi.com/apigeek/api/google-search3/)
   - [Bing Web Search](https://rapidapi.com/microsoft-azure-org-microsoft-cognitive-services/api/bing-web-search1/)
   - [Web Search API](https://rapidapi.com/contextualwebsearch/api/web-search/)

4. **Configure API credentials** in `config.js`:
   ```javascript
   const API_CONFIG = {
       RAPID_API_KEY: 'your_api_key_here',
       RAPID_API_HOST: 'your_api_host_here',
       ENDPOINT: 'your_api_endpoint_here'
   };
   ```

5. **Start your web server** and navigate to the application

## 🔧 Configuration

### API Setup

1. Open `config.js`
2. Replace placeholder values with your actual API credentials:
   - `RAPID_API_KEY`: Your RapidAPI key from the dashboard
   - `RAPID_API_HOST`: The API host (e.g., 'google-search3.p.rapidapi.com')
   - `ENDPOINT`: The full API endpoint URL

### Customization

You can customize various aspects of the application:

- **Search parameters** in `config.js`
- **Predefined dork templates** in `index.html`
- **Styling and colors** in `css/style.css`
- **API integration** in `js/app.js`

## 📖 Usage

### Basic Search
1. Enter your search query in the main search box
2. Click "Search" or press Enter
3. View results with pagination support

### Quick Dorks
Click any of the predefined dork buttons for common searches:
- **Pastebin Passwords**: `site:pastebin.com password`
- **PDF Confidential**: `filetype:pdf confidential`
- **Config Files**: `intitle:index.of config.php`
- **Admin Panels**: `inurl:admin login`
- And more...

### Advanced Options
- Configure results per page (10-100)
- Set safe search level
- Apply date filters

### Export Results
- Use `exportResults('json')` or `exportResults('csv')` in browser console
- Or add export buttons to the UI as needed

## 🔍 Common Dork Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `site:` | Search specific websites | `site:example.com login` |
| `filetype:` | Search for file types | `filetype:pdf confidential` |
| `intitle:` | Search in page titles | `intitle:"index of" config` |
| `inurl:` | Search in URLs | `inurl:admin panel` |
| `intext:` | Search in page content | `intext:"password" site:pastebin.com` |
| `cache:` | Show cached version | `cache:example.com` |
| `related:` | Find related sites | `related:example.com` |

## ⚖️ Legal Disclaimer

**IMPORTANT**: This tool is provided for educational and authorized testing purposes only.

### You agree to:
- Use this tool only on systems you own or have explicit written permission to test
- Comply with all applicable local, state, and federal laws
- Not use this tool for malicious purposes
- Take full responsibility for your actions

The developers are not responsible for any misuse or damage caused by the use of this tool.

## 🔒 Security Features

- Input sanitization to prevent XSS attacks
- URL validation for external links
- Content Security Policy ready
- No sensitive data logging
- Secure API key handling

## 🛡️ Best Practices

1. **Always get permission** before testing on systems you don't own
2. **Respect rate limits** and terms of service
3. **Use responsibly** for legitimate security research
4. **Keep your API keys secure** and never commit them to version control
5. **Stay updated** on legal requirements in your jurisdiction

## 🐛 Troubleshooting

### Common Issues

1. **"API configuration is missing"**
   - Check that `config.js` has valid API credentials
   - Ensure the config file is loaded before `app.js`

2. **"Search failed" errors**
   - Verify your API subscription is active
   - Check API rate limits and quotas
   - Ensure the endpoint URL is correct

3. **No results returned**
   - Try different search queries
   - Check if the API response format matches the parser

4. **CORS errors**
   - Some APIs may require server-side proxy
   - Consider implementing a backend API wrapper

## 📁 File Structure

```
dorking-website/
├── index.html          # Main HTML file
├── config.js           # API configuration
├── README.md          # This file
├── css/
│   └── style.css      # Styles and themes
├── js/
│   └── app.js         # Main JavaScript application
└── assets/            # Images and other assets
```

## 🤝 Contributing

Feel free to contribute by:
- Reporting bugs
- Suggesting new features
- Adding more predefined dorks
- Improving the UI/UX
- Adding support for more APIs

## 📄 License

This project is provided for educational purposes. Please use responsibly and in accordance with applicable laws.

---

**Remember: With great power comes great responsibility. Use this tool ethically!**

---

**© 2025 DorkMaster - Built by Secre for ethical security research**
