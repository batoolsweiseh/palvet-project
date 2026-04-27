import React from 'react';
import './DashboardFooter.css';

const DashboardFooter = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="dashboard-footer">
            <div className="footer-content">
                <div className="footer-right">
                    <p>جميع الحقوق محفوظة لموقع Palvet © {currentYear}</p>
                </div>
                <div className="footer-left">
                    <nav className="footer-links">
                        <a href="/contact">اتصل بنا</a>
                        <span className="separator">|</span>
                        <a href="/terms">الشروط والأحكام</a>
                        <span className="separator">|</span>
                        <a href="/privacy">سياسة الخصوصية</a>
                    </nav>
                </div>
            </div>
        </footer>
    );
};

export default DashboardFooter;
