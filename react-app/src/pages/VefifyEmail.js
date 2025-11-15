import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./VerifyEmailPage.css";

function VefifyEmail() {
  const navigate = useNavigate();
  const { email, token } = useParams();
  const { isAuthenticated, getRedirectPath, loading, verifyEmail } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');


  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate(getRedirectPath(), { replace: true });
    }
  }, [isAuthenticated, loading, navigate, getRedirectPath]);

  useEffect(() => {
    verifyEmailRequest();
    
  }, [email, token]);

  const verifyEmailRequest = async () => {
    try {    
        const verifyData = {
            email,
            token,
        };

        const result = await verifyEmail(verifyData);

        if (result.success) {
        setSuccess('Email verified successfully! You can now login with your credentials.');
        

        // Redirect to login after a short delay
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(result.error || 'Verification failed. Please try again.');
      }
    } catch (error) {
      console.error('Verification error:', error);
      setError('An unexpected error occurred. Please try again.');

      // Redirect to login after a short delay
        setTimeout(() => {
          navigate('/login');
        }, 3000);
    } finally {
      setIsLoading(false);
    }

  };


  // Show loading while checking auth state
  if (loading) {
    return (
      <div className="signup-container">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          fontSize: '18px'
        }}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <>
        <div className="email-container">
            {success &&
            <div className="email-card">
                <div className="email-header">
                    <h1>Email Verified Successfully</h1>
                </div>
                <div className="email-content">
                    <p className="message">
                        Your email address has been successfully verified. Thank you for confirming your account!
                    </p>
                    
                    <div className="icon-container">
                        <img 
                        src="https://cdn-icons-png.flaticon.com/512/845/845646.png" 
                        alt="Success" 
                        class="success-icon"
                        />
                    </div>
                    <button onClick={() => navigate('/')} className="btn-primary">
                        Login
                    </button>
                </div>
            </div>
            }

            {error &&
            <div className="email-card danger">
                <div className="email-header">
                    <h1>Invalid or Expired Link</h1>
                </div>
                <div className="email-content">
                    <p className="message">
                       Sorry, this verification link is invalid or has already been used.
                    </p>
                    
                    <div className="icon-container">
                        <img src="https://cdn-icons-png.flaticon.com/512/463/463612.png" alt="Error" width="80" height="80"/>

                    </div>
                    <button onClick={() => navigate('/')} className="btn-primary">
                        Login
                    </button>
                </div>
            </div>
            }

        </div>
    </>
  );
}

export default VefifyEmail;