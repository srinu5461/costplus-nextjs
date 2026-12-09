'use client'
import React from 'react'
import Link from 'next/link'
import Image from 'next/image'

export function About() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-blue-900 to-blue-700 text-white py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">About Cost Plus 100</h1>
          <p className="text-lg md:text-xl text-blue-100 max-w-3xl mx-auto">
            Australia's wholesale and dropship hub — over 150,000 SKUs across commercial kitchen, furniture, home living, bedding and outdoor categories.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Cost Plus 100 was built to give Australian resellers, businesses and trade buyers a single destination for wholesale-priced stock — without the complexity of managing dozens of supplier relationships.
            </p>
            <p className="text-gray-600 leading-relaxed mb-4">
              We aggregate the best of Nisbets, Dropshipzone, Commercial Direct and other leading Australian distributors into one clean, searchable catalogue — and pass the savings directly to you.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Whether you're a café owner equipping a new kitchen, an online retailer building a dropship catalogue, or a facilities manager buying in bulk — we have you covered.
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-lg">
            <img
              src="/about_us/hero_kitchen.webp"
              alt="Commercial kitchen equipment"
              className="w-full h-72 object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = '/about_us/hero_kitchen.png' }}
            />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 bg-blue-50">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '150,000+', label: 'SKUs Available' },
              { value: '3+', label: 'Major Suppliers' },
              { value: 'AU-Wide', label: 'Delivery' },
              { value: '24/7', label: 'Online Ordering' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="text-3xl font-extrabold text-blue-600 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Suppliers */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">Our Supplier Network</h2>
          <p className="text-gray-500 text-center mb-10">We partner with Australia's most trusted wholesale distributors.</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Nisbets',
                desc: 'The UK\'s largest catering equipment supplier, now in Australia. Commercial kitchen equipment, cookware, tableware and more.',
              },
              {
                name: 'Dropshipzone',
                desc: 'Australia\'s leading dropship platform with over 100,000 SKUs across furniture, home living, bedding, outdoor and more.',
              },
              {
                name: 'Commercial Direct',
                desc: 'Premium commercial kitchen and refrigeration equipment at competitive trade prices for Australian businesses.',
              },
            ].map((s) => (
              <div key={s.name} className="border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition">
                <h3 className="text-lg font-bold text-gray-900 mb-2">{s.name}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Warehouse */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="rounded-2xl overflow-hidden shadow-lg order-2 md:order-1">
            <img
              src="/about_us/warehouse.webp"
              alt="Our warehouse"
              className="w-full h-72 object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = '/about_us/warehouse.png' }}
            />
          </div>
          <div className="order-1 md:order-2">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Based in Eastern Creek, NSW</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Our logistics hub is located in Eastern Creek, Western Sydney — giving us fast access to road, rail and air freight corridors for delivery across Australia.
            </p>
            <p className="text-gray-600 leading-relaxed">
              We work with our supplier partners to fulfil orders from their own warehouses, keeping overhead low and delivery times fast — most metro orders arrive within 2–5 business days.
            </p>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">The Team</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              We're a small, focused team of wholesale and e-commerce specialists who understand the challenges Australian resellers and business buyers face — finding the right product, at the right price, with reliable delivery.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Our customer service team is available Monday to Friday, 9am–5pm AEST. We're always happy to help with product questions, bulk orders or account enquiries.
            </p>
            <div className="mt-6 flex gap-4">
              <Link href="/contact" className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700 transition text-sm">
                Contact Us
              </Link>
              <Link href="/products" className="inline-flex items-center gap-2 border border-blue-600 text-blue-600 px-5 py-3 rounded-lg font-semibold hover:bg-blue-50 transition text-sm">
                Browse Products
              </Link>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-lg">
            <img
              src="/about_us/team.webp"
              alt="Our team"
              className="w-full h-72 object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = '/about_us/team.png' }}
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-gradient-to-br from-blue-700 to-blue-900 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Ready to start saving?</h2>
          <p className="text-blue-100 mb-8">Create a free account and get instant access to wholesale prices on 150,000+ products.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/customer/register" className="bg-white text-blue-700 px-8 py-3 rounded-lg font-bold hover:bg-blue-50 transition">
              Create Account
            </Link>
            <Link href="/products" className="border border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white/10 transition">
              Browse Catalogue
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
