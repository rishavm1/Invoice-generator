"use client";

import { useState, useRef } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  discount: number;
}

interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  from: {
    name: string;
    email: string;
    address: string;
  };
  to: {
    name: string;
    email: string;
    address: string;
  };
  items: InvoiceItem[];
  notes: string;
  tax: number;
}

export function InvoiceGenerator() {
  const [invoice, setInvoice] = useState<InvoiceData>({
    invoiceNumber: `INV-${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    from: { name: "", email: "", address: "" },
    to: { name: "", email: "", address: "" },
    items: [{ id: "1", description: "", quantity: 1, rate: 0, discount: 0 }],
    notes: "",
    tax: 0,
  });

  const invoiceRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<InvoiceData[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const addItem = () => {
    setInvoice({
      ...invoice,
      items: [...invoice.items, { id: Date.now().toString(), description: "", quantity: 1, rate: 0, discount: 0 }],
    });
  };

  const removeItem = (id: string) => {
    setInvoice({
      ...invoice,
      items: invoice.items.filter((item) => item.id !== id),
    });
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setInvoice({
      ...invoice,
      items: invoice.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  const subtotal = invoice.items.reduce((sum, item) => {
    const itemTotal = item.quantity * item.rate;
    const discountAmount = (itemTotal * item.discount) / 100;
    return sum + (itemTotal - discountAmount);
  }, 0);
  const taxAmount = (subtotal * invoice.tax) / 100;
  const total = subtotal + taxAmount;

  const downloadPDF = async () => {
    if (!invoiceRef.current) return;
    
    setIsGenerating(true);
    
    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`invoice-${invoice.invoiceNumber}.pdf`);
      
      setHistory([...history, { ...invoice }]);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const loadInvoice = (inv: InvoiceData) => {
    setInvoice(inv);
    setShowHistory(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-50 py-12 px-4 transition-all duration-500">
      <div className="max-w-5xl mx-auto">
        {/* Hidden Invoice Template for PDF */}
        <div ref={invoiceRef} className="absolute -left-[9999px] w-[210mm] bg-white p-12">
          <div className="space-y-8">
            <div className="flex justify-between items-start border-b-4 border-orange-500 pb-6">
              <div>
                <h1 className="text-5xl font-bold text-gray-900 mb-2">INVOICE</h1>
                <p className="text-gray-600">#{invoice.invoiceNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Date: {invoice.date}</p>
                <p className="text-sm text-gray-600">Due: {invoice.dueDate}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-bold text-gray-500 mb-2">FROM</h3>
                <p className="font-semibold text-gray-900">{invoice.from.name}</p>
                <p className="text-sm text-gray-600">{invoice.from.email}</p>
                <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.from.address}</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-500 mb-2">BILL TO</h3>
                <p className="font-semibold text-gray-900">{invoice.to.name}</p>
                <p className="text-sm text-gray-600">{invoice.to.email}</p>
                <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.to.address}</p>
              </div>
            </div>

            <div>
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100 border-b-2 border-gray-300">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Qty</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Rate</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Disc%</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item) => {
                    const itemTotal = item.quantity * item.rate;
                    const discountAmount = (itemTotal * item.discount) / 100;
                    const finalAmount = itemTotal - discountAmount;
                    return (
                      <tr key={item.id} className="border-b border-gray-200">
                        <td className="py-3 px-4 text-gray-800">{item.description}</td>
                        <td className="py-3 px-4 text-center text-gray-800">{item.quantity}</td>
                        <td className="py-3 px-4 text-right text-gray-800">₹{item.rate.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right text-gray-800">{item.discount}%</td>
                        <td className="py-3 px-4 text-right text-gray-800">₹{finalAmount.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-semibold text-gray-900">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Tax ({invoice.tax}%):</span>
                  <span className="font-semibold text-gray-900">₹{taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-3 border-t-2 border-gray-300">
                  <span className="text-xl font-bold text-gray-900">Total:</span>
                  <span className="text-2xl font-bold text-orange-600">₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {invoice.notes && (
              <div className="border-t pt-6">
                <h3 className="text-sm font-bold text-gray-500 mb-2">NOTES</h3>
                <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.notes}</p>
              </div>
            )}

            <div className="text-center text-xs text-gray-500 pt-8 border-t">
              <p>Thank you for your business!</p>
            </div>
          </div>
        </div>

        {/* Visible Form */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
          <div className="bg-gradient-to-r from-orange-500 to-yellow-500 p-8 text-white">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold mb-2">Invoice Generator</h1>
                <p className="text-orange-100">Create professional invoices in seconds</p>
              </div>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="px-4 py-2 bg-white text-orange-600 rounded-lg hover:bg-orange-50 transition-all duration-300 font-semibold"
              >
                {showHistory ? 'Hide History' : `History (${history.length})`}
              </button>
            </div>
          </div>

          {showHistory && history.length > 0 && (
            <div className="p-8 border-b bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Invoice History</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {history.map((inv, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-white rounded-lg hover:shadow-md transition-all cursor-pointer" onClick={() => loadInvoice(inv)}>
                    <div>
                      <p className="font-semibold text-gray-800">{inv.invoiceNumber}</p>
                      <p className="text-sm text-gray-600">{inv.to.name} - {inv.date}</p>
                    </div>
                    <p className="font-bold text-orange-600">₹{(inv.items.reduce((sum, item) => {
                      const itemTotal = item.quantity * item.rate;
                      const discountAmount = (itemTotal * item.discount) / 100;
                      return sum + (itemTotal - discountAmount);
                    }, 0) * (1 + inv.tax / 100)).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-8 space-y-8">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Invoice Number</label>
                <input
                  type="text"
                  value={invoice.invoiceNumber}
                  onChange={(e) => setInvoice({ ...invoice, invoiceNumber: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={invoice.date}
                  onChange={(e) => setInvoice({ ...invoice, date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Due Date</label>
                <input
                  type="date"
                  value={invoice.dueDate}
                  onChange={(e) => setInvoice({ ...invoice, dueDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b-2 border-orange-500 pb-2">From</h3>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={invoice.from.name}
                  onChange={(e) => setInvoice({ ...invoice, from: { ...invoice.from, name: e.target.value } })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                />
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={invoice.from.email}
                  onChange={(e) => setInvoice({ ...invoice, from: { ...invoice.from, email: e.target.value } })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                />
                <textarea
                  placeholder="Your Address"
                  value={invoice.from.address}
                  onChange={(e) => setInvoice({ ...invoice, from: { ...invoice.from, address: e.target.value } })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                  rows={3}
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 border-b-2 border-yellow-500 pb-2">Bill To</h3>
                <input
                  type="text"
                  placeholder="Client Name"
                  value={invoice.to.name}
                  onChange={(e) => setInvoice({ ...invoice, to: { ...invoice.to, name: e.target.value } })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
                />
                <input
                  type="email"
                  placeholder="client@email.com"
                  value={invoice.to.email}
                  onChange={(e) => setInvoice({ ...invoice, to: { ...invoice.to, email: e.target.value } })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
                />
                <textarea
                  placeholder="Client Address"
                  value={invoice.to.address}
                  onChange={(e) => setInvoice({ ...invoice, to: { ...invoice.to, address: e.target.value } })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
                  rows={3}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">Items</h3>
                <button
                  onClick={addItem}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-lg hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 hover:scale-105"
                >
                  <Plus className="w-4 h-4" />
                  Add Item
                </button>
              </div>

              <div className="grid grid-cols-12 gap-2 mb-2 px-4">
                <div className="col-span-4 text-sm font-semibold text-gray-600">Description</div>
                <div className="col-span-2 text-sm font-semibold text-gray-600 text-center">Quantity</div>
                <div className="col-span-2 text-sm font-semibold text-gray-600 text-center">Rate</div>
                <div className="col-span-2 text-sm font-semibold text-gray-600 text-center">Discount %</div>
                <div className="col-span-1 text-sm font-semibold text-gray-600 text-right">Amount</div>
                <div className="col-span-1"></div>
              </div>

              <div className="space-y-3">
                {invoice.items.map((item) => {
                  const itemTotal = item.quantity * item.rate;
                  const discountAmount = (itemTotal * item.discount) / 100;
                  const finalAmount = itemTotal - discountAmount;
                  return (
                    <div key={item.id} className="grid grid-cols-12 gap-2 items-center bg-gray-50 p-4 rounded-lg transition-all duration-200 hover:bg-gray-100 hover:shadow-md">
                      <input
                        type="text"
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                        className="col-span-4 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                      />
                      <input
                        type="number"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, "quantity", parseInt(e.target.value) || 0)}
                        className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                      />
                      <input
                        type="number"
                        placeholder="Rate"
                        value={item.rate}
                        onChange={(e) => updateItem(item.id, "rate", parseFloat(e.target.value) || 0)}
                        className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                      />
                      <input
                        type="number"
                        placeholder="Disc%"
                        value={item.discount}
                        onChange={(e) => updateItem(item.id, "discount", parseFloat(e.target.value) || 0)}
                        className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                      />
                      <div className="col-span-1 text-right font-semibold text-gray-700">
                        ₹{finalAmount.toFixed(2)}
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="col-span-1 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <div className="w-full md:w-1/2 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Subtotal:</span>
                  <span className="font-semibold text-gray-900">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center gap-4">
                  <span className="text-gray-700">Tax (%):</span>
                  <input
                    type="number"
                    value={invoice.tax}
                    onChange={(e) => setInvoice({ ...invoice, tax: parseFloat(e.target.value) || 0 })}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-right transition-all duration-200"
                  />
                  <span className="font-semibold text-gray-900">₹{taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t-2 border-gray-300">
                  <span className="text-xl font-bold text-gray-900">Total:</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-yellow-600 bg-clip-text text-transparent">
                    ₹{total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Notes</label>
              <textarea
                placeholder="Additional notes or payment terms..."
                value={invoice.notes}
                onChange={(e) => setInvoice({ ...invoice, notes: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                rows={4}
              />
            </div>

            <div className="flex gap-4 justify-end pt-6 border-t">
              <button
                onClick={downloadPDF}
                disabled={isGenerating}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-lg hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <Download className={`w-5 h-5 ${isGenerating ? 'animate-bounce' : ''}`} />
                {isGenerating ? 'Generating PDF...' : 'Download PDF'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
