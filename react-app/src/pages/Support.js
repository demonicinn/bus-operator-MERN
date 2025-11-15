import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Support.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function Support() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('faq');
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userData = localStorage.getItem('userData');
    
    if (!isLoggedIn || !userData) {
      // Redirect to login if not authenticated
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setContactForm(prev => ({
        ...prev,
        name: `${parsedUser.firstName} ${parsedUser.lastName}`,
        email: parsedUser.email
      }));
      setIsLoading(false);
    } catch (error) {
      console.error('Error loading user data:', error);
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('isLoggedIn');
    
    // Redirect to login
    navigate('/login');
  };

  const handleInputChange = (field, value) => {
    setContactForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!contactForm.subject || !contactForm.message) {
      alert('Please fill in all required fields');
      return;
    }

    // Simulate sending message
    alert('Your message has been sent successfully! We will get back to you within 24 hours.');
    
    // Reset form (keep name and email)
    setContactForm(prev => ({
      ...prev,
      subject: '',
      message: ''
    }));
  };

  const faqData = [
    {
      question: "How do I book a ticket?",
      answer: "You can book a ticket by searching for trips on our Search Trips page, selecting your preferred bus, and completing the booking process with passenger details and payment."
    },
    {
      question: "Can I cancel my booking?",
      answer: "Yes, you can cancel your booking from the My Bookings page. Cancellation policies may vary depending on the bus operator and timing of cancellation."
    },
    {
      question: "How do I change passenger details?",
      answer: "You can edit passenger details by going to My Bookings, finding your booking, and clicking the edit button. Note that some changes may require contacting customer support."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept major credit cards (Visa, MasterCard), debit cards, and local payment methods depending on your location."
    },
    {
      question: "Is my booking confirmed immediately?",
      answer: "Yes, once payment is completed, your booking is confirmed immediately and you'll receive a confirmation with all trip details."
    },
    {
      question: "What if my bus is delayed or cancelled?",
      answer: "In case of delays or cancellations, we'll notify you immediately via SMS and email. You can reschedule or request a full refund in such cases."
    }
  ];

  if (isLoading) {
    return (
      <div className="support-container">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <div className="header">
        <div className="logo">🚌 Intercity bus</div>
        <div className="header-nav">
          <button 
            className={`header-nav-tab ${activeTab === 'faq' ? 'active' : ''}`}
            onClick={() => setActiveTab('faq')}
          >
            FAQ
          </button>
          <button 
            className={`header-nav-tab ${activeTab === 'contact' ? 'active' : ''}`}
            onClick={() => setActiveTab('contact')}
          >
            Contact Us
          </button>
          <button 
            className={`header-nav-tab ${activeTab === 'help' ? 'active' : ''}`}
            onClick={() => setActiveTab('help')}
          >
            Help Guide
          </button>
        </div>
        <div className="header-right">

          <ProfileHeader
                  user={user}
                  />
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Page Title */}
      <div className="page-title">Support Center</div>

      <div className="main-content">
        <div className="support-content">
          {/* Quick Actions */}
          <div className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="action-grid">
              <button onClick={() => navigate('/search-trips')} className="action-card">
                <span className="action-icon">🔍</span>
                <span className="action-text">Search Trips</span>
              </button>
              <button onClick={() => navigate('/my-bookings')} className="action-card">
                <span className="action-icon">📋</span>
                <span className="action-text">My Bookings</span>
              </button>
              <button onClick={() => setActiveTab('contact')} className="action-card">
                <span className="action-icon">💬</span>
                <span className="action-text">Contact Support</span>
              </button>
              <button className="action-card">
                <span className="action-icon">📞</span>
                <span className="action-text">Call Us: +1-800-BUS-HELP</span>
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'faq' && (
              <div className="faq-section">
                <h3>Frequently Asked Questions</h3>
                <div className="faq-list">
                  {faqData.map((faq, index) => (
                    <div key={index} className="faq-item">
                      <div className="faq-question">
                        <h4>{faq.question}</h4>
                      </div>
                      <div className="faq-answer">
                        <p>{faq.answer}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="contact-section">
                <h3>Contact Us</h3>
                <div className="contact-info">
                  <div className="contact-methods">
                    <div className="contact-method">
                      <span className="contact-icon">📧</span>
                      <div>
                        <h4>Email</h4>
                        <p>support@intercitybus.com</p>
                      </div>
                    </div>
                    <div className="contact-method">
                      <span className="contact-icon">📞</span>
                      <div>
                        <h4>Phone</h4>
                        <p>+1-800-BUS-HELP (24/7)</p>
                      </div>
                    </div>
                    <div className="contact-method">
                      <span className="contact-icon">💬</span>
                      <div>
                        <h4>Live Chat</h4>
                        <p>Available 6 AM - 11 PM</p>
                      </div>
                    </div>
                  </div>

                  <form className="contact-form" onSubmit={handleContactSubmit}>
                    <div className="form-group">
                      <label>Name</label>
                      <input
                        type="text"
                        value={contactForm.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        readOnly
                      />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        readOnly
                      />
                    </div>
                    <div className="form-group">
                      <label>Subject *</label>
                      <select
                        value={contactForm.subject}
                        onChange={(e) => handleInputChange('subject', e.target.value)}
                        required
                      >
                        <option value="">Select a subject</option>
                        <option value="booking-issue">Booking Issue</option>
                        <option value="payment-problem">Payment Problem</option>
                        <option value="refund-request">Refund Request</option>
                        <option value="schedule-change">Schedule Change</option>
                        <option value="technical-support">Technical Support</option>
                        <option value="general-inquiry">General Inquiry</option>
                        <option value="complaint">Complaint</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Message *</label>
                      <textarea
                        value={contactForm.message}
                        onChange={(e) => handleInputChange('message', e.target.value)}
                        placeholder="Describe your issue or question in detail..."
                        rows="5"
                        required
                      />
                    </div>
                    <button type="submit" className="submit-btn">Send Message</button>
                  </form>
                </div>
              </div>
            )}

            {activeTab === 'help' && (
              <div className="help-section">
                <h3>Help Guide</h3>
                <div className="help-topics">
                  <div className="help-topic">
                    <h4>🎫 Booking a Trip</h4>
                    <ul>
                      <li>Search for available trips using origin and destination</li>
                      <li>Select your preferred bus and time</li>
                      <li>Enter passenger details accurately</li>
                      <li>Complete payment to confirm booking</li>
                      <li>Receive confirmation via email and SMS</li>
                    </ul>
                  </div>
                  
                  <div className="help-topic">
                    <h4>📝 Managing Your Bookings</h4>
                    <ul>
                      <li>View all bookings in the My Bookings section</li>
                      <li>Edit passenger details before departure</li>
                      <li>Cancel bookings according to cancellation policy</li>
                      <li>Download tickets and receipts</li>
                    </ul>
                  </div>

                  <div className="help-topic">
                    <h4>💳 Payment & Refunds</h4>
                    <ul>
                      <li>We accept major credit/debit cards</li>
                      <li>Payment is processed securely</li>
                      <li>Refunds are processed within 5-7 business days</li>
                      <li>Cancellation fees may apply based on timing</li>
                    </ul>
                  </div>

                  <div className="help-topic">
                    <h4>🚌 Travel Day</h4>
                    <ul>
                      <li>Arrive at the station 30 minutes before departure</li>
                      <li>Bring valid ID and booking confirmation</li>
                      <li>Check for any schedule updates before traveling</li>
                      <li>Contact support for any issues during travel</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Support;