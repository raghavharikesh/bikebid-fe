import React from 'react';
import { 
  Search, 
  UserCheck, 
  Gavel, 
  CreditCard, 
  Truck, 
  Shield, 
  FileText, 
  Clock, 
  CheckCircle,
  Users,
  Award,
  TrendingUp,
  Eye,
  Bell
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';

export const HowItWorks: React.FC = () => {
  const { user } = useAuth();

  const buyerSteps = [
    {
      icon: Search,
      title: "Browse & Research",
      description: "Explore our extensive inventory of professionally inspected vehicles. Use advanced filters to find exactly what you're looking for.",
      details: [
        "View detailed photos and specifications",
        "Read comprehensive inspection reports",
        "Check vehicle history and maintenance records",
        "Compare similar vehicles and market prices"
      ]
    },
    {
      icon: UserCheck,
      title: "Register & Verify",
      description: "Create your buyer account and complete our quick verification process to start bidding.",
      details: [
        "Provide basic contact information",
        "Verify your identity with government ID",
        "Set up secure payment methods",
        "Complete buyer orientation tutorial"
      ]
    },
    {
      icon: Gavel,
      title: "Place Your Bids",
      description: "Participate in live auctions with real-time bidding. Our system keeps you informed every step of the way.",
      details: [
        "Set maximum bid limits for automatic bidding",
        "Receive instant notifications on bid status",
        "Track auction countdown timers",
        "View live bid history and competition"
      ]
    },
    {
      icon: CreditCard,
      title: "Secure Payment",
      description: "Complete your purchase with our offline payment system.",
      details: [
        "Pay deposit immediately after winning",
        "Complete final payment within 48 hours",
        "Multiple payment options available",
        "Secure transaction processing"
      ]
    },
    {
      icon: Truck,
      title: "Delivery & Pickup",
      description: "Arrange convenient delivery or pickup of your purchased vehicle with full documentation.",
      details: [
        "Schedule pickup at our inspection centers",
        "Arrange nationwide delivery service",
        "Receive all legal documentation",
        "Complete vehicle transfer process"
      ]
    }
  ];

  const sellerSteps = [
    {
      icon: FileText,
      title: "List Your Vehicle",
      description: "Submit your vehicle details and schedule a professional inspection at one of our certified centers.",
      details: [
        "Complete detailed vehicle information form",
        "Upload initial photos and documentation",
        "Schedule inspection appointment",
        "Set reserve price and auction duration"
      ]
    },
    {
      icon: Shield,
      title: "Professional Inspection",
      description: "Our certified mechanics perform a comprehensive 150-point inspection of your vehicle.",
      details: [
        "Engine and transmission assessment",
        "Brake and safety systems check",
        "Interior and exterior condition review",
        "Professional photography session"
      ]
    },
    {
      icon: TrendingUp,
      title: "Live Auction",
      description: "Your vehicle goes live in our auction platform where verified buyers compete for the best price.",
      details: [
        "Real-time bidding environment",
        "Professional auction management",
        "Transparent bidding process",
        "Reserve price protection"
      ]
    },
    {
      icon: CreditCard,
      title: "Get Paid",
      description: "Receive payment quickly and securely once the auction closes and buyer completes payment.",
      details: [
        "Instant notification of sale completion",
        "Secure payment processing",
        "Fast transfer to your bank account",
        "Complete transaction documentation"
      ]
    }
  ];

  const features = [
    {
      icon: Shield,
      title: "Secure Transactions",
      description: "Bank-level security with encrypted payments and fraud protection for all transactions."
    },
    {
      icon: Eye,
      title: "Complete Transparency",
      description: "Full inspection reports, vehicle history, and real-time bidding ensure complete transparency."
    },
    {
      icon: Clock,
      title: "Fast Process",
      description: "From listing to sale completion in as little as 7 days with our streamlined process."
    },
    {
      icon: Users,
      title: "Expert Support",
      description: "Dedicated support team available 24/7 to assist with any questions or concerns."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-900 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              How BikeBid Works
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 max-w-3xl mx-auto">
              Simple, transparent, and secure bike auctions for buyers and sellers across Morocco
            </p>
          </div>
        </div>
      </section>

      {/* For Buyers Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              For <span className="text-primary-600">Buyers</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Find and purchase your perfect vehicle through our secure auction platform
            </p>
          </div>

          <div className="space-y-16">
            {buyerSteps.map((step, index) => (
              <div key={index} className="flex flex-col lg:flex-row items-center gap-12">
                <div className={`lg:w-1/2 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="flex items-center mb-6">
                    <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center mr-4">
                      <step.icon className="w-8 h-8" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-primary-600 mb-1">
                        Step {index + 1}
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">{step.title}</h3>
                    </div>
                  </div>
                  <p className="text-lg text-gray-600 mb-6">{step.description}</p>
                  <ul className="space-y-2">
                    {step.details.map((detail, detailIndex) => (
                      <li key={detailIndex} className="flex items-center text-gray-700">
                        <CheckCircle className="w-5 h-5 text-success-500 mr-3 flex-shrink-0" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={`lg:w-1/2 ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <div className="bg-gradient-to-br from-primary-50 to-accent-50 p-8 rounded-2xl">
                    <img
                      src={`https://images.pexels.com/photos/${
                        index === 0 ? '116675' : 
                        index === 1 ? '1149137' : 
                        index === 2 ? '1719647' : 
                        index === 3 ? '164634' : '919073'
                      }/pexels-photo-${
                        index === 0 ? '116675' : 
                        index === 1 ? '1149137' : 
                        index === 2 ? '1719647' : 
                        index === 3 ? '164634' : '919073'
                      }.jpeg?auto=compress&cs=tinysrgb&w=600`}
                      alt={step.title}
                      className="rounded-lg shadow-lg w-full"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Sellers Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              For <span className="text-accent-600">Sellers</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Sell your vehicle quickly and securely to verified buyers across Morocco
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {sellerSteps.map((step, index) => (
              <Card key={index} className="text-center" hover>
                <div className="w-16 h-16 bg-accent-600 text-white rounded-full flex items-center justify-center mx-auto mb-6">
                  <step.icon className="w-8 h-8" />
                </div>
                <div className="text-sm font-medium text-accent-600 mb-2">
                  Step {index + 1}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{step.title}</h3>
                <p className="text-gray-600 mb-6">{step.description}</p>
                <ul className="space-y-2 text-left">
                  {step.details.map((detail, detailIndex) => (
                    <li key={detailIndex} className="flex items-start text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-success-500 mr-2 mt-0.5 flex-shrink-0" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose BikeBid?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience the most trusted and efficient bike auction platform in Morocco
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      { !user && (
        <section className="py-20 bg-primary-600 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-primary-100 mb-8">
              Join thousands of satisfied buyers and sellers on Morocco's premier bike auction platform
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button 
                  size="lg"
                  variant="outline"
                  className="bg-blue-800 text-white hover:text-primary-600 hover:bg-blue-800 w-full sm:w-auto"
                >
                  Start Buying Bikes
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-primary-600 w-full sm:w-auto">
                  Start Selling Bikes
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
