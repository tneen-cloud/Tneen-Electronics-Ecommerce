import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="hidden md:block bg-gray-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Image 
              src="/LOGO.png" 
              alt="Tneen Laptops" 
              width={120} 
              height={40} 
              className="h-10 w-auto mb-4"
              style={{ width: 'auto', height: '40px' }}
              unoptimized
            />
            <p className="text-gray-400">
              Your trusted source for professional laptops and computing solutions.
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  Products
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Cart
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Shipping & Contact</h4>
            <p className="text-gray-400 mb-2">
              <span className="text-green-400 font-semibold">Free Shipping</span> - 1-10 days delivery
            </p>
            <p className="text-gray-400 mb-2">
              Email: info@tneenlaptops.com
            </p>
            <p className="text-gray-400">
              Phone: +252658501165
            </p>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} Tneen Laptops. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

