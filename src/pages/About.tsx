import React from 'react';
import { 
  Shield, 
  Users, 
  Award, 
  TrendingUp, 
  MapPin, 
  Calendar,
  CheckCircle,
  Target,
  Heart,
  Zap,
  Globe,
  Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';

export const About: React.FC = () => {
  const { user } = useAuth();

  const stats = [
    { number: '10,000+', label: 'Vehicles Sold', icon: TrendingUp },
    { number: '25,000+', label: 'Happy Customers', icon: Users },
    { number: '50+', label: 'Cities Covered', icon: MapPin },
    { number: '99.8%', label: 'Customer Satisfaction', icon: Star },
  ];

  const values = [
    {
      icon: Shield,
      title: 'Trust & Security',
      description: 'We prioritize the security of every transaction and the trust of our community through rigorous verification processes and transparent operations.'
    },
    {
      icon: CheckCircle,
      title: 'Quality Assurance',
      description: 'Every vehicle undergoes professional inspection by certified mechanics, ensuring buyers receive accurate information about their purchase.'
    },
    {
      icon: Heart,
      title: 'Customer First',
      description: 'Our customers are at the heart of everything we do. We provide exceptional support and continuously improve based on feedback.'
    },
    {
      icon: Zap,
      title: 'Innovation',
      description: 'We leverage cutting-edge technology to create the most efficient and user-friendly bike auction experience in Morocco.'
    }
  ];

  const team = [
    {
      name: 'Ahmed Benali',
      role: 'CEO & Founder',
      image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=300',
      description: 'Former automotive industry executive with 15+ years of experience in the Moroccan market.'
    },
    {
      name: 'Fatima Alaoui',
      role: 'CTO',
      image: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=300',
      description: 'Technology leader specializing in secure payment systems and real-time auction platforms.'
    },
    {
      name: 'Hassan Ziani',
      role: 'Head of Operations',
      image: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=300',
      description: 'Operations expert ensuring smooth auction processes and quality vehicle inspections nationwide.'
    },
    {
      name: 'Aicha Mansouri',
      role: 'Customer Success Director',
      image: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=300',
      description: 'Dedicated to ensuring exceptional customer experience and building lasting relationships.'
    }
  ];

  const milestones = [
    {
      year: '2020',
      title: 'BikeBid Founded',
      description: 'Started with a vision to revolutionize bike buying and selling in Morocco'
    },
    {
      year: '2021',
      title: 'First 1,000 Sales',
      description: 'Reached our first major milestone with successful auctions across major cities'
    },
    {
      year: '2022',
      title: 'Nationwide Expansion',
      description: 'Extended services to all major cities and regions across Morocco'
    },
    {
      year: '2023',
      title: 'Mobile App Launch',
      description: 'Launched mobile application for seamless bidding on-the-go'
    },
    {
      year: '2024',
      title: 'Market Leader',
      description: 'Became Morocco\'s leading online bike auction platform with 25,000+ users'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-900 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              About Bikebidmaroc
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 max-w-4xl mx-auto">
              Revolutionizing the automotive marketplace in Morocco through trust, transparency, and technology
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Our Mission
              </h2>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                At Bikebidmaroc, we're transforming how people buy and sell bikes by creating the most trusted, 
                transparent, and efficient automotive marketplace in the region. Our mission is to connect buyers 
                and sellers through a secure platform that ensures fair pricing and quality assurance.
              </p>
              <p className="text-lg text-gray-700 mb-8 leading-relaxed">
                We believe that buying or selling a bike should be straightforward, secure, and stress-free. 
                That's why we've built a platform that combines cutting-edge technology with rigorous quality 
                standards to deliver an exceptional experience for all our users.
              </p>
              <div className="flex items-center space-x-4">
                <Target className="w-8 h-8 text-primary-600" />
                <span className="text-lg font-semibold text-gray-900">
                  Making bike transactions simple, secure, and transparent
                </span>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.pexels.com/photos/1149137/pexels-photo-1149137.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Our Mission"
                className="rounded-lg shadow-xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-primary-600 text-white p-6 rounded-lg shadow-lg">
                <div className="text-2xl font-bold">2024</div>
                <div className="text-sm">Founded in Morocco</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Our Impact in Numbers
            </h2>
            <p className="text-xl text-primary-100">
              Trusted by thousands across Morocco
            </p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-8 h-8" />
                </div>
                <div className="text-3xl md:text-4xl font-bold mb-2">{stat.number}</div>
                <div className="text-primary-100">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Core Values
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The principles that guide everything we do at Bikebidmaroc
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="text-center" hover>
                <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <value.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{value.title}</h3>
                <p className="text-gray-600 leading-relaxed">{value.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Meet Our Team
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The passionate professionals behind Bikebidmaroc's success
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <Card key={index} className="text-center" hover>
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                />
                <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
                <div className="text-primary-600 font-medium mb-4">{member.role}</div>
                <p className="text-gray-600 text-sm leading-relaxed">{member.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Journey
            </h2>
            <p className="text-xl text-gray-600">
              Key milestones in Bikebidmaroc's growth story
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-primary-200"></div>
            
            <div className="space-y-12">
              {milestones.map((milestone, index) => (
                <div key={index} className={`flex items-center ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}>
                  <div className={`w-1/2 ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                    <Card>
                      <div className="text-2xl font-bold text-primary-600 mb-2">{milestone.year}</div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{milestone.title}</h3>
                      <p className="text-gray-600">{milestone.description}</p>
                    </Card>
                  </div>
                  <div className="w-4 h-4 bg-primary-600 rounded-full border-4 border-white shadow-lg z-10"></div>
                  <div className="w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      { !user && (
        <section className="py-20 bg-primary-600 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Join the BikeBid Community
            </h2>
            <p className="text-xl text-primary-100 mb-8">
              Be part of Morocco's most trusted automotive marketplace
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button 
                  size="lg"
                  variant="outline"
                  className="bg-blue-800 text-white hover:text-primary-600 hover:bg-blue-800 w-full sm:w-auto"
                >
                  Get Started Today
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-primary-600 w-full sm:w-auto">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
