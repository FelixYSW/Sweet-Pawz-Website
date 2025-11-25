import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Phone, Mail, CheckCircle, XCircle } from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import { createAppointment, fetchAppointments } from '../api/appointments';

interface Appointment {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

const Appointments = () => {
  const { addNotification } = useNotificationStore();
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    preferredDate: '',
    preferredTime: '',
    purpose: 'shop_visit',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [appointmentId, setAppointmentId] = useState('');
  const [showForm, setShowForm] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const appointment = await createAppointment(formData);
      setAppointmentId(appointment.id);
      setSubmitted(true);
      setShowForm(false);
    } catch (error) {
      console.error('Failed to create appointment:', error);
      addNotification({
        message: 'Failed to book appointment. Please try again.',
        type: 'error',
      });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-primary-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-primary-600" size={48} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Appointment Request Submitted!</h2>
          <p className="text-gray-600 mb-2">We've received your appointment request.</p>
          <p className="text-gray-600 mb-4">Appointment ID: <span className="font-semibold">{appointmentId}</span></p>
          <p className="text-sm text-gray-500 mb-8">
            We'll review your request (including late night appointments!) and notify you via email whether it's 
            <strong> approved</strong> or <strong>rejected</strong>. Please check your email for updates.
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setShowForm(true);
              setFormData({
                customerName: '',
                email: '',
                phone: '',
                preferredDate: '',
                preferredTime: '',
                purpose: 'shop_visit',
                notes: '',
              });
            }}
            className="btn-primary w-full"
          >
            Book Another Appointment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="bg-gradient-to-r from-primary-500 to-primary-700 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">Book an Appointment</h1>
          <p className="text-xl text-primary-100 max-w-3xl mx-auto">
            We don't have fixed business hours! Book an appointment at any time that works for you.
            <br />
            <span className="text-lg">Late night appointments are welcome! Just book and we'll let you know if it's approved or rejected.</span>
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="card p-8 mb-8">
              <div className="flex items-start space-x-4 mb-6">
                <div className="bg-primary-100 p-3 rounded-lg">
                  <MapPin className="text-primary-600" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Shop Location</h3>
                  <p className="text-gray-600">123 Pet Street, Hamster City, Malaysia</p>
                </div>
              </div>
              <div className="flex items-start space-x-4 mb-6">
                <div className="bg-primary-100 p-3 rounded-lg">
                  <Clock className="text-primary-600" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Appointment-Based Service</h3>
                  <p className="text-gray-600">
                    We operate by appointment only - no fixed business hours!<br />
                    Book any time that suits you, including late nights.<br />
                    We'll review your request and notify you of approval or rejection.
                  </p>
                </div>
              </div>
              <div className="bg-primary-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>How it works:</strong> Simply fill out the form below with your preferred date and time. 
                  We accept appointments at any hour, including late night slots! Once submitted, we'll review your request 
                  and send you a confirmation email if approved, or let you know if we need to suggest an alternative time. 
                  Last minute appointments (same day) are also welcome!
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Appointment Request Form</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Full Name *</label>
                  <input
                    type="text"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    required
                    className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="e.g., +60 12-345 6789"
                    className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Purpose of Visit *</label>
                  <select
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleChange}
                    required
                    className="select-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="shop_visit">Shop Visit - Choose Hamster</option>
                    <option value="pickup">Pickup Pre-ordered Hamster</option>
                    <option value="consultation">Consultation</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Preferred Date *</label>
                    <input
                      type="date"
                      name="preferredDate"
                      value={formData.preferredDate}
                      onChange={handleChange}
                      min={getMinDate()}
                      required
                      className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Preferred Time *</label>
                    <input
                      type="time"
                      name="preferredTime"
                      value={formData.preferredTime}
                      onChange={handleChange}
                      required
                      className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Additional Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Any special requests or questions..."
                    className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full btn-primary mt-6 py-3 text-lg"
              >
                Submit Appointment Request
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Appointments;

