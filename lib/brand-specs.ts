import { Product } from './types';

/**
 * Fetch product specifications from official brand websites
 * Supports Dell, Lenovo, HP, ASUS, and other major brands
 */
export async function fetchBrandSpecifications(product: Product): Promise<Partial<Product['specs']>> {
  const brand = product.brand.toLowerCase();
  const productName = product.name.split('–')[0].trim();
  
  try {
    // Dell specifications
    if (brand.includes('dell')) {
      return await fetchDellSpecs(productName);
    }
    
    // Lenovo specifications
    if (brand.includes('lenovo')) {
      return await fetchLenovoSpecs(productName);
    }
    
    // HP specifications
    if (brand.includes('hp')) {
      return await fetchHPSpecs(productName);
    }
    
    // ASUS specifications
    if (brand.includes('asus')) {
      return await fetchASUSSpecs(productName);
    }
    
    // Acer specifications
    if (brand.includes('acer')) {
      return await fetchAcerSpecs(productName);
    }
    
  } catch (error) {
    console.error(`Error fetching specs for ${product.name}:`, error);
  }
  
  return {};
}

/**
 * Fetch Dell specifications from Dell support/manuals pages
 */
async function fetchDellSpecs(productName: string): Promise<Partial<Product['specs']>> {
  try {
    // Extract model number from product name (e.g., "Latitude 7390", "XPS 13", "Inspiron 15")
    const modelMatch = productName.match(/(?:Latitude|XPS|Inspiron|Precision|Alienware|Vostro|OptiPlex)\s+(\d+[A-Z]?[\dA-Z-]*)/i);
    if (!modelMatch) return {};
    
    const fullModel = modelMatch[0].trim();
    const modelNumber = modelMatch[1];
    const productLine = fullModel.split(/\s+/)[0].toLowerCase(); // latitude, xps, inspiron, etc.
    
    // Try multiple URL patterns for Dell manuals
    const urlPatterns = [
      `https://www.dell.com/support/manuals/en-us/${productLine}-${modelNumber.toLowerCase()}-2-in-1-laptop/${productLine}_${modelNumber.toLowerCase()}_2in1_om/technical-specifications`,
      `https://www.dell.com/support/manuals/en-us/${productLine}-${modelNumber.toLowerCase()}-laptop/${productLine}_${modelNumber.toLowerCase()}_om/technical-specifications`,
      `https://www.dell.com/support/manuals/en-us/${productLine}-${modelNumber.toLowerCase()}/${productLine}_${modelNumber.toLowerCase()}_om/technical-specifications`,
      `https://www.dell.com/support/manuals/en-us/${productLine}-${modelNumber.toLowerCase()}/technical-specifications`,
    ];
    
    for (const url of urlPatterns) {
      try {
        const response = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
          }
        });
        
        if (response.ok) {
          const html = await response.text();
          const specs = parseDellSpecsHTML(html);
          if (Object.keys(specs).length > 0) {
            return specs;
          }
        }
      } catch (err) {
        // Try next URL pattern
        continue;
      }
    }
  } catch (error) {
    console.error('Error fetching Dell specs:', error);
  }
  
  return {};
}

/**
 * Parse Dell specifications from HTML
 * Extracts specs from Dell's technical specifications table format
 */
function parseDellSpecsHTML(html: string): Partial<Product['specs']> {
  const specs: Partial<Product['specs']> = {};
  
  // Clean HTML - remove scripts and styles
  const cleanHtml = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  
  // Extract from table format (Dell uses tables for specs)
  // Look for table rows with specification data
  
  // Extract processor - look for "Processor" or "Processor family" in table
  const processorPatterns = [
    /Processor[^<]*family[^<]*:?\s*([^<\n]+(?:Intel|AMD|Core|i\d+|Ryzen|Kaby|Lake|Tiger|Ice)[^<\n]+)/i,
    /Processor[^<]*:?\s*([^<\n]+(?:Intel|AMD|Core|i\d+|Ryzen)[^<\n]+)/i,
  ];
  for (const pattern of processorPatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      specs.processor = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').substring(0, 100);
      break;
    }
  }
  
  // Extract RAM - look for "Memory" in table
  const ramPatterns = [
    /Memory[^<]*:?\s*([^<\n]+(?:LPDDR|DDR|GB|MB)[^<\n]+)/i,
    /RAM[^<]*:?\s*([^<\n]+(?:GB|MB|DDR)[^<\n]+)/i,
  ];
  for (const pattern of ramPatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      const ramText = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
      // Extract just the GB amount
      const gbMatch = ramText.match(/(\d+)\s*GB/i);
      if (gbMatch) {
        specs.ram = `${gbMatch[1]}GB`;
      } else {
        specs.ram = ramText.substring(0, 50);
      }
      break;
    }
  }
  
  // Extract storage - look for "Storage" in table
  const storagePatterns = [
    /Storage[^<]*options?[^<]*:?\s*([^<\n]+(?:GB|TB|SSD|HDD|M\.2|PCIe)[^<\n]+)/i,
    /Storage[^<]*:?\s*([^<\n]+(?:GB|TB|SSD|HDD)[^<\n]+)/i,
  ];
  for (const pattern of storagePatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      const storageText = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
      // Extract size and type
      const sizeMatch = storageText.match(/(\d+)\s*(GB|TB)/i);
      const typeMatch = storageText.match(/(SSD|HDD|PCIe|M\.2)/i);
      if (sizeMatch && typeMatch) {
        specs.storage = `${sizeMatch[1]}${sizeMatch[2]} ${typeMatch[1]}`;
      } else {
        specs.storage = storageText.substring(0, 100);
      }
      break;
    }
  }
  
  // Extract display - look for "Display" in table
  const displayPatterns = [
    /Display[^<]*:?\s*([^<\n]+(?:inch|"|FHD|HD|UHD|4K|WVA|IPS|OLED)[^<\n]+)/i,
  ];
  for (const pattern of displayPatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      const displayText = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
      specs.display = displayText.substring(0, 100);
      // Extract screen size
      const screenSizeMatch = displayText.match(/(\d+(?:\.\d+)?)\s*(?:inch|")/i);
      if (screenSizeMatch) {
        specs.screen = `${screenSizeMatch[1]}"`;
      }
      break;
    }
  }
  
  // Extract battery - look for "Battery" in table
  const batteryPatterns = [
    /Battery[^<]*options?[^<]*:?\s*([^<\n]+(?:Whr|mAh|Cell|Polymer)[^<\n]+)/i,
    /Battery[^<]*:?\s*([^<\n]+(?:Whr|mAh|Cell)[^<\n]+)/i,
  ];
  for (const pattern of batteryPatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      specs.battery = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').substring(0, 50);
      break;
    }
  }
  
  // Extract OS - look for "Operating System" in table
  const osPatterns = [
    /Operating\s+System[^<]*:?\s*([^<\n]+(?:Windows|Linux|macOS|Ubuntu)[^<\n]+)/i,
  ];
  for (const pattern of osPatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      specs.os = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').substring(0, 50);
      break;
    }
  }
  
  // Extract graphics - look for "Graphics" in table
  const graphicsPatterns = [
    /Graphics[^<]*:?\s*([^<\n]+(?:Intel|NVIDIA|AMD|Radeon|GeForce|HD|UHD|Integrated)[^<\n]+)/i,
  ];
  for (const pattern of graphicsPatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      specs.gpu = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').substring(0, 100);
      break;
    }
  }
  
  // Extract ports - look for "Ports" in table
  const portsPatterns = [
    /Ports?[^<]*Slots?[^<]*Chassis[^<]*:?\s*([^<\n]+(?:USB|HDMI|Thunderbolt|Type-C|DisplayPort)[^<\n]+)/i,
    /Ports?[^<]*:?\s*([^<\n]+(?:USB|HDMI|Thunderbolt|Type-C)[^<\n]+)/i,
  ];
  for (const pattern of portsPatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      const portsText = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
      specs.ports = portsText.split(/[x\d\s]+(?:USB|HDMI|Thunderbolt|Type-C|DisplayPort)/i)
        .filter(p => p.trim().length > 0)
        .map(p => p.trim().substring(0, 50));
      break;
    }
  }
  
  // Extract connectivity - look for "Connectivity" in table
  const connectivityPatterns = [
    /Connectivity[^<]*:?\s*([^<\n]+(?:WiFi|Bluetooth|LTE|5G|802\.11|Wireless)[^<\n]+)/i,
  ];
  for (const pattern of connectivityPatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      const connText = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
      specs.connectivity = connText.split(/[,;]/).map(c => c.trim()).filter(c => c.length > 0);
      break;
    }
  }
  
  // Extract weight - look for "Weight" in table
  const weightPatterns = [
    /Weight[^<]*:?\s*([^<\n]+(?:kg|g|lb|oz|pounds)[^<\n]+)/i,
  ];
  for (const pattern of weightPatterns) {
    const match = cleanHtml.match(pattern);
    if (match) {
      specs.weight = match[1].trim().replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').substring(0, 30);
      break;
    }
  }
  
  return specs;
}

/**
 * Fetch Lenovo specifications
 */
async function fetchLenovoSpecs(productName: string): Promise<Partial<Product['specs']>> {
  try {
    // Extract model (e.g., "ThinkPad X1", "IdeaPad 3")
    const modelMatch = productName.match(/(?:ThinkPad|IdeaPad|Legion|Yoga|ThinkBook)\s+([A-Z0-9]+)/i);
    if (!modelMatch) return {};
    
    const modelNumber = modelMatch[0].trim();
    const searchQuery = encodeURIComponent(`${modelNumber} specifications`);
    
    // Lenovo support URL pattern
    const supportUrl = `https://support.lenovo.com/us/en/solutions/${modelNumber}`;
    
    const response = await fetch(supportUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (response.ok) {
      const html = await response.text();
      return parseLenovoSpecsHTML(html);
    }
  } catch (error) {
    console.error('Error fetching Lenovo specs:', error);
  }
  
  return {};
}

/**
 * Parse Lenovo specifications from HTML
 */
function parseLenovoSpecsHTML(html: string): Partial<Product['specs']> {
  return parseDellSpecsHTML(html); // Similar structure, reuse parser
}

/**
 * Fetch HP specifications
 */
async function fetchHPSpecs(productName: string): Promise<Partial<Product['specs']>> {
  try {
    // Extract model (e.g., "Pavilion 15", "Envy 13", "Spectre x360")
    const modelMatch = productName.match(/(?:Pavilion|Envy|Spectre|EliteBook|ProBook|Omen|ZBook)\s+([A-Z0-9]+)/i);
    if (!modelMatch) return {};
    
    const modelNumber = modelMatch[0].trim();
    const searchQuery = encodeURIComponent(`${modelNumber} specifications`);
    
    // HP support URL
    const supportUrl = `https://support.hp.com/us-en/product/${modelNumber}`;
    
    const response = await fetch(supportUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (response.ok) {
      const html = await response.text();
      return parseHPSpecsHTML(html);
    }
  } catch (error) {
    console.error('Error fetching HP specs:', error);
  }
  
  return {};
}

/**
 * Parse HP specifications from HTML
 */
function parseHPSpecsHTML(html: string): Partial<Product['specs']> {
  return parseDellSpecsHTML(html); // Similar structure
}

/**
 * Fetch ASUS specifications
 */
async function fetchASUSSpecs(productName: string): Promise<Partial<Product['specs']>> {
  try {
    // Extract model (e.g., "ZenBook 13", "ROG Strix")
    const modelMatch = productName.match(/(?:ZenBook|VivoBook|ROG|TUF|ProArt|ExpertBook)\s+([A-Z0-9]+)/i);
    if (!modelMatch) return {};
    
    const modelNumber = modelMatch[0].trim();
    const searchQuery = encodeURIComponent(`${modelNumber} specifications`);
    
    // ASUS support URL
    const supportUrl = `https://www.asus.com/support/${modelNumber}`;
    
    const response = await fetch(supportUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (response.ok) {
      const html = await response.text();
      return parseDellSpecsHTML(html); // Similar structure
    }
  } catch (error) {
    console.error('Error fetching ASUS specs:', error);
  }
  
  return {};
}

/**
 * Fetch Acer specifications
 */
async function fetchAcerSpecs(productName: string): Promise<Partial<Product['specs']>> {
  try {
    // Extract model (e.g., "Swift 3", "Predator Helios")
    const modelMatch = productName.match(/(?:Swift|Aspire|Predator|Nitro|Spin|TravelMate)\s+([A-Z0-9]+)/i);
    if (!modelMatch) return {};
    
    const modelNumber = modelMatch[0].trim();
    
    // Acer support URL
    const supportUrl = `https://www.acer.com/support/${modelNumber}`;
    
    const response = await fetch(supportUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (response.ok) {
      const html = await response.text();
      return parseDellSpecsHTML(html);
    }
  } catch (error) {
    console.error('Error fetching Acer specs:', error);
  }
  
  return {};
}

