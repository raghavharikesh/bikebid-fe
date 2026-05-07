import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import {
  MapPin,
  Phone,
  Mail,
  AlertCircle,
  Clock,
  Send,
  MessageSquare,
  HelpCircle,
  Users,
  Building,
  Globe,
  Facebook,
  Twitter,
  Instagram,
  Linkedin
} from 'lucide-react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { Button } from '@/components/ui/Button';
import { useAppDispatch } from '@/hooks/reduxHooks';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { createContactRequest } from '@/redux/slices/contactSlice';

// Validation schema using Yup
const validationSchema = Yup.object({
  name: Yup.string()
    .min(2, 'Name must be at least 2 characters')
    .required('Full name is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  phone: Yup.string().required('Phone number is required'),
  category: Yup.string()
    .required('Please select a category'),
  subject: Yup.string()
    .min(5, 'Subject must be at least 5 characters')
    .required('Subject is required'),
  message: Yup.string()
    .min(10, 'Message must be at least 10 characters')
    .required('Message is required')
});

export const Contact = () => {
  const dispatch = useAppDispatch();
  const [formError, setFormError] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email Addresses',
      details: [
        'General: info@bikebid.ma',
        'Support: support@bikebid.ma',
        'Sales: sales@bikebid.ma',
        'Press: press@bikebid.ma'
      ]
    },
    {
      icon: Clock,
      title: 'Business Hours',
      details: [
        'Monday - Friday: 8:00 AM - 6:00 PM',
        'Saturday: 9:00 AM - 4:00 PM',
        'Sunday: Closed',
        'Emergency Support: 24/7'
      ]
    }
  ];

  const offices = [
    {
      city: 'Casablanca',
      address: 'Twin Center, Tour A, 12th Floor',
      phone: '+212 522-XXX-XXX',
      email: 'casablanca@bikebid.ma'
    },
    {
      city: 'Rabat',
      address: 'Agdal Business Center, 5th Floor',
      phone: '+212 537-XXX-XXX',
      email: 'rabat@bikebid.ma'
    },
    {
      city: 'Marrakech',
      address: 'Gueliz Business District, 3rd Floor',
      phone: '+212 524-XXX-XXX',
      email: 'marrakech@bikebid.ma'
    },
    {
      city: 'Tangier',
      address: 'Marina Bay Business Center, 8th Floor',
      phone: '+212 539-XXX-XXX',
      email: 'tangier@bikebid.ma'
    }
  ];

  const categories = [
    { value: 'general', label: 'General Inquiry' },
    { value: 'support', label: 'Customer Support' },
    { value: 'technical', label: 'Technical Issue' },
    { value: 'billing', label: 'Billing & Payments' },
    { value: 'partnership', label: 'Business Partnership' },
    { value: 'press', label: 'Press & Media' }
  ];

  const faqs = [
    {
      question: 'How do I register for an account?',
      answer: 'Click on "Get Started" and choose whether you want to buy or sell vehicles. Complete the registration form and verify your email address.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major Moroccan banks, credit cards, and mobile payment solutions including Payzone and CMI.'
    },
    {
      question: 'How long does the auction process take?',
      answer: 'Most auctions run for 3-7 days. You\'ll receive notifications about auction status and can track progress in real-time.'
    },
    {
      question: 'Is there a warranty on purchased vehicles?',
      answer: 'All vehicles come with our inspection guarantee. Additional warranty options are available through our certified partners.'
    }
  ];

  const initialValues = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    category: 'general',
    message: ''
  };

  const handleSubmit = async (values, { resetForm }) => {
    setLoading(true);
    setFormError(null);

    const data = new FormData();
    data.append('contact[name]', values.name);
    data.append('contact[email]', values.email);
    data.append('contact[phone]', values.phone);
    data.append('contact[category]', values.category);
    data.append('contact[subject]', values.subject);
    data.append('contact[message]', values.message);

    try {
      await dispatch(createContactRequest(data)).then(() => {
        setShowSuccess(true);
        setLoading(false);
        resetForm();
      });
    } catch (error) {
      console.error('Submission error:', error);
      setFormError('Failed to send message. Please check the inputs.');
      setLoading(false);
    }
    setTimeout(() => setShowSuccess(false), 5000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-900 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Contact Us
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 max-w-3xl mx-auto">
              Get in touch with our team. We're here to help with any questions or support you need.
            </p>
          </div>
        </div>
      </section>
      {/* Contact Form & Info */}
      <section className="pt-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Contact Form */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Send us a Message</h2>
             
              {showSuccess && (
                <div className="mb-6">
                  <Alert
                    type="success"
                    title="Message Sent Successfully!"
                    message="Thank you for contacting us. We'll get back to you within 24 hours."
                    dismissible
                    onDismiss={() => setShowSuccess(false)}
                  />
                </div>
              )}
              {formError && (
                <div className="mb-6 p-4 bg-red-50 rounded-lg text-red-700">
                  <AlertCircle className="h-5 w-5 inline-block mr-2" />
                  {formError}
                </div>
              )}
              <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
              >
                {({ isSubmitting, setFieldValue, values }) => (
                  <Form className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name *
                        </label>
                        <Field
                          type="text"
                          name="name"
                          className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder="Enter your full name"
                        />
                        <ErrorMessage
                          name="name"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email Address *
                        </label>
                        <Field
                          type="email"
                          name="email"
                          className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder="Enter your email"
                        />
                        <ErrorMessage
                          name="email"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                        <PhoneInput
                          country={'us'}
                          value={values.phone}
                          onChange={(phone) => setFieldValue('phone', phone)}
                          inputClass="!w-full !h-[50px] px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          containerClass="!w-full"
                          buttonClass="h-full"
                          disabled={isSubmitting}
                        />
                        <ErrorMessage name="phone" component="div" className="text-red-600 text-sm" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Category *
                        </label>
                        <Field
                          as="select"
                          name="category"
                          className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        >
                          {categories.map(category => (
                            <option key={category.value} value={category.value}>
                              {category.label}
                            </option>
                          ))}
                        </Field>
                        <ErrorMessage
                          name="category"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Subject *
                      </label>
                      <Field
                        type="text"
                        name="subject"
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="Brief description of your inquiry"
                      />
                      <ErrorMessage
                        name="subject"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Message *
                      </label>
                      <Field
                        as="textarea"
                        name="message"
                        rows={6}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="Please provide details about your inquiry..."
                      />
                      <ErrorMessage
                        name="message"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full"
                      loading={loading || isSubmitting}
                      disabled={isSubmitting}
                    >
                      <Send className="w-5 h-5 mr-2" />
                      Send Message
                    </Button>
                  </Form>
                )}
              </Formik>
            </div>
            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-8">Get in Touch</h2>
                <p className="text-lg text-gray-600 mb-8">
                  We're here to help! Reach out to us through any of the following channels,
                  and our team will get back to you as soon as possible.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {contactInfo.map((info, index) => (
                  <Card key={index}>
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <info.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">{info.title}</h3>
                        <div className="space-y-1">
                          {info.details.map((detail, detailIndex) => (
                            <p key={detailIndex} className="text-sm text-gray-600">
                              {detail}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
              {/* Social Media */}
              <Card>
                <h3 className="font-semibold text-gray-900 mb-4">Follow Us</h3>
                <div className="flex space-x-4">
                  <a href="#" className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors">
                    <Facebook className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-blue-400 text-white rounded-full flex items-center justify-center hover:bg-blue-500 transition-colors">
                    <Twitter className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-pink-600 text-white rounded-full flex items-center justify-center hover:bg-pink-700 transition-colors">
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-blue-700 text-white rounded-full flex items-center justify-center hover:bg-blue-800 transition-colors">
                    <Linkedin className="w-5 h-5" />
                  </a>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>
      {/* Office Locations */}
      {/*<section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Offices
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Visit us at any of our locations across Morocco
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {offices.map((office, index) => (
              <Card key={index} hover>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Building className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{office.city}</h3>
                  <p className="text-gray-600 text-sm mb-4">{office.address}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-center text-gray-600">
                      <Phone className="w-4 h-4 mr-2" />
                      {office.phone}
                    </div>
                    <div className="flex items-center justify-center text-gray-600">
                      <Mail className="w-4 h-4 mr-2" />
                      {office.email}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>*/}
      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-gray-600">
              Quick answers to common questions
            </p>
          </div>
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <Card key={index}>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{faq.question}</h3>
                    <p className="text-gray-600">{faq.answer}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          {/*<div className="text-center mt-12">
            <p className="text-gray-600 mb-4">
              Can't find what you're looking for?
            </p>
            <Button variant="outline">
              <MessageSquare className="w-4 h-4 mr-2" />
              View All FAQs
            </Button>
          </div>*/}
        </div>
      </section>
    </div>
  );
};