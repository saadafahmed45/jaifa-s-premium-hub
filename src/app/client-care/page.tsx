export const metadata = {
  title: "Client Care & Policies",
  description:
    "Shipping, bespoke alterations, garment care, returns, privacy policy, and size measurements for JAIFA Fashion House.",
};

export default function ClientCarePage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
      <div className="border-b border-[#DFC4C8] pb-8">
        <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
          Atelier Services
        </span>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#342327]">
          Client Care & House Policies
        </h1>
      </div>

      <div className="mt-10 space-y-12 text-sm leading-relaxed text-[#342327]/85">
        <section id="shipping">
          <h2 className="font-serif text-2xl text-[#342327]">
            Shipping & Express Delivery
          </h2>
          <p className="mt-2">
            Orders within Dhaka arrive via climate-protected boutique courier within
            24–48 hours (complimentary above ৳8,500; flat ৳150 otherwise). Nationwide
            Bangladesh deliveries arrive in 3–4 business days (৳250). International
            shipments dispatch via DHL Express in 4–6 business days ($25 flat,
            complimentary above $120).
          </p>
        </section>

        <section id="returns">
          <h2 className="font-serif text-2xl text-[#342327]">
            Returns, Exchanges & Alterations
          </h2>
          <p className="mt-2">
            Unworn, unwashed pieces with intact atelier tags may be exchanged within 14
            days of delivery. Our Gulshan-2 flagship offers complimentary sleeve and
            hem alterations on all ready-to-wear ensembles.
          </p>
        </section>

        <section id="size-guide">
          <h2 className="font-serif text-2xl text-[#342327]">
            Size & Bespoke Fit Guide (Inches)
          </h2>
          <div className="mt-4 overflow-x-auto border border-[#DFC4C8] bg-[#FFFFFF] p-4">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DFC4C8] text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                  <th className="py-2.5">Size</th>
                  <th className="py-2.5">Bust</th>
                  <th className="py-2.5">Waist</th>
                  <th className="py-2.5">Hip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFC4C8]/50">
                <tr><td className="py-2.5 font-medium">XS</td><td>34</td><td>28</td><td>37</td></tr>
                <tr><td className="py-2.5 font-medium">S</td><td>36</td><td>30</td><td>39</td></tr>
                <tr><td className="py-2.5 font-medium">M</td><td>38</td><td>32</td><td>41</td></tr>
                <tr><td className="py-2.5 font-medium">L</td><td>40</td><td>34</td><td>43</td></tr>
                <tr><td className="py-2.5 font-medium">XL</td><td>42</td><td>36</td><td>46</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="care">
          <h2 className="font-serif text-2xl text-[#342327]">
            Garment Preservation Care
          </h2>
          <p className="mt-2">
            Store silk, Jamdani muslin, and zari-embroidered velvet flat or lightly
            rolled inside the breathable muslin pouch supplied with your order. Avoid
            direct steam on metallic zardozi or Tilla threadwork.
          </p>
        </section>

        <section id="privacy">
          <h2 className="font-serif text-2xl text-[#342327]">Privacy Policy</h2>
          <p className="mt-2">
            Client details, Google OAuth credentials, and order histories are stored
            exclusively to fulfill deliveries, preserve wishlists, and assist with
            tailoring appointments. We never sell or distribute client data.
          </p>
        </section>

        <section id="terms">
          <h2 className="font-serif text-2xl text-[#342327]">Terms of Service</h2>
          <p className="mt-2">
            Natural handloom textiles carry subtle yarn variations that signify
            authentic pit-loom weaving rather than manufacturing defects.
          </p>
        </section>
      </div>
    </div>
  );
}
