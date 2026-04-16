import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

// Steps match the physical paper form sections
const STEPS = ['Student Details', 'Parents & Village', 'Witnesses', 'Institution', 'Review & Submit'];

const DOC_TYPES = [
  { value: 'acceptance_letter', label: 'Acceptance / Offer Letter *' },
  { value: 'transcript',        label: 'Academic Transcript / Enrollment Confirmation' },
  { value: 'nid',               label: 'National ID (NID) or Photo ID *' },
  { value: 'proof_of_residency',label: 'Proof of Residency' },
  { value: 'other',             label: 'Other Supporting Document' },
];

const INSTITUTIONS = [
  'University of Papua New Guinea (UPNG)',
  'PNG University of Technology (Unitech)',
  'Divine Word University (DWU)',
  'Pacific Adventist University (PAU)',
  'University of Goroka (UoG)',
  'PNG University of Natural Resources and Environment (PNGUNRE)',
  'Vudal University',
  'PNG Defence Force Academy',
  'Holy Trinity Teachers College',
  'Madang Teachers College',
  'Other (specify below)',
];

function emptyForm() {
  return {
    // Student details (paper form: Name of Student, Village, LLG, Phone No.)
    student_full_name: '', village: '', llg_id: '', ward: '',
    phone: '', email: '', nid: '',
    date_of_birth: '', gender: '',
    // Parents (paper form: Name of Father, Name of Mother, Parents Reside in, Occupation of Parents)
    father_name: '', mother_name: '',
    parents_reside_in: '', occupation_of_parents: '',
    // Witnesses (paper form: Village Councillor, Priest/Pastor)
    councillor_name: '', councillor_phone: '',
    priest_pastor_name: '', priest_pastor_phone: '',
    // Institution (paper form: Institution Accepted In)
    institution_name: '', institution_location: '', institution_type: '',
    course: '', year_of_study: '', academic_year: new Date().getFullYear().toString(),
    student_id_no: '', fee_amount: '', institution_bank: '', institution_account: '',
  };
}

export default function ApplicationForm() {
  const navigate = useNavigate();
  const [step, setStep]     = useState(0);
  const [llgs, setLlgs]     = useState([]);
  const [form, setForm]     = useState(emptyForm());
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState(null);
  // Document upload state
  const [docType, setDocType]   = useState('acceptance_letter');
  const [docFile, setDocFile]   = useState(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState([]);

  useEffect(() => {
    api.get('/public/llgs').then((r) => setLlgs(r.data)).catch(() => {});
  }, []);

  function change(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  function next() { setStep((s) => Math.min(s + 1, 4)); }
  function prev() { setStep((s) => Math.max(s - 1, 0)); }

  async function submit() {
    setSubmitting(true);
    try {
      const res = await api.post('/applications', form);
      setSubmittedApp(res.data.application);
      setStep(5); // Move to doc upload step (step 5, after 0–4 form steps)
      toast.success(`Application submitted! Reference: ${res.data.reference_no}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  }

  async function uploadDoc(e) {
    e.preventDefault();
    if (!docFile) return toast.error('Please select a file');
    setUploadingDoc(true);
    try {
      const fd = new FormData();
      fd.append('document', docFile);
      fd.append('doc_type', docType);
      await api.post(`/applications/${submittedApp.id}/documents`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadedDocs((p) => [...p, { label: DOC_TYPES.find((d) => d.value === docType)?.label, name: docFile.name }]);
      setDocFile(null);
      toast.success('Document uploaded successfully');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploadingDoc(false);
    }
  }

  // ── Step renders ──────────────────────────────────────────────────────────

  if (step === 5) {
    return (
      <div className="page-container max-w-2xl">
        <div className="card text-center py-6 mb-6">
          <div className="w-14 h-14 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white mb-1">Application Submitted!</h2>
          <p className="text-blue-200/70 text-sm">
            Reference: <span className="text-blue-300 font-semibold">{submittedApp?.reference_no}</span>
          </p>
          <p className="text-blue-200/60 text-sm mt-2">
            Now upload your supporting documents below. You can also upload them later from your dashboard.
          </p>
        </div>

        <div className="card mb-4">
          <h3 className="font-bold text-white mb-4">Upload Supporting Documents</h3>
          <form onSubmit={uploadDoc} className="space-y-4">
            <div>
              <label className="label">Document Type</label>
              <select className="select-field" value={docType} onChange={(e) => setDocType(e.target.value)}>
                {DOC_TYPES.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">File (PDF, JPEG, PNG — max 5 MB)</label>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setDocFile(e.target.files[0])}
                className="input-field file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-blue-500/30 file:text-blue-200 file:text-sm cursor-pointer" />
            </div>
            <button type="submit" disabled={uploadingDoc || !docFile} className="btn-primary w-full">
              {uploadingDoc ? 'Uploading…' : 'Upload Document'}
            </button>
          </form>

          {uploadedDocs.length > 0 && (
            <div className="mt-5">
              <p className="text-xs text-blue-300/70 mb-2 font-medium uppercase tracking-wider">Uploaded</p>
              <ul className="space-y-1">
                {uploadedDocs.map((d, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-green-300">
                    <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-blue-200/80">{d.label}</span>
                    <span className="text-blue-400/50 text-xs">({d.name})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <button onClick={() => navigate('/dashboard')} className="btn-primary w-full">
          Go to My Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="page-container max-w-2xl">
      <h1 className="page-title text-center">New Application</h1>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8 gap-1">
        {STEPS.map((label, i) => (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center gap-1 text-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i < step  ? 'bg-green-500 text-white' :
                i === step ? 'bg-blue-500 text-white ring-2 ring-blue-300' :
                             'bg-white/10 text-white/40'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-xs hidden sm:block ${i === step ? 'text-blue-300 font-medium' : 'text-white/40'}`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 rounded-full transition-all ${i < step ? 'bg-green-500' : 'bg-white/15'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="card">
        {/* ── Step 0: Student Details ── */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white mb-4">Student Details</h2>
            <div>
              <label className="label">Name of Student *</label>
              <input name="student_full_name" required className="input-field"
                placeholder="e.g. Mary John Kambe" value={form.student_full_name} onChange={change} />
            </div>
            <div>
              <label className="label">Village *</label>
              <input name="village" required className="input-field"
                placeholder="e.g. Hayfield Village" value={form.village} onChange={change} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">LLG *</label>
                <select name="llg_id" required className="select-field" value={form.llg_id} onChange={change}>
                  <option value="">Select LLG</option>
                  {llgs.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Ward</label>
                <input name="ward" className="input-field"
                  placeholder="e.g. Ward 3" value={form.ward} onChange={change} />
              </div>
            </div>
            <div>
              <label className="label">Phone No. / Numbers *</label>
              <input type="tel" name="phone" className="input-field"
                placeholder="+675 7XXX XXXX" value={form.phone} onChange={change} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Date of Birth</label>
                <input type="date" name="date_of_birth" className="input-field"
                  value={form.date_of_birth} onChange={change} />
              </div>
              <div>
                <label className="label">Gender</label>
                <select name="gender" className="select-field" value={form.gender} onChange={change}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" name="email" className="input-field"
                placeholder="your@email.com" value={form.email} onChange={change} />
            </div>
            <div>
              <label className="label">National ID (NID) Number</label>
              <input name="nid" className="input-field"
                placeholder="NID number" value={form.nid} onChange={change} />
            </div>
          </div>
        )}

        {/* ── Step 1: Parents & Village ── */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white mb-4">Parents Information</h2>
            <div>
              <label className="label">Name of Father</label>
              <input name="father_name" className="input-field"
                placeholder="Father's full name" value={form.father_name} onChange={change} />
            </div>
            <div>
              <label className="label">Name of Mother</label>
              <input name="mother_name" className="input-field"
                placeholder="Mother's full name" value={form.mother_name} onChange={change} />
            </div>
            <div>
              <label className="label">Parents Reside in</label>
              <input name="parents_reside_in" className="input-field"
                placeholder="e.g. Yangoru Station" value={form.parents_reside_in} onChange={change} />
            </div>
            <div>
              <label className="label">Occupation of Parents</label>
              <input name="occupation_of_parents" className="input-field"
                placeholder="e.g. Subsistence Farmer" value={form.occupation_of_parents} onChange={change} />
            </div>
          </div>
        )}

        {/* ── Step 2: Witnesses ── */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-white mb-4">Witness Information</h2>
            <p className="text-xs text-blue-300/70 -mt-2">
              As per the paper form, your application must be witnessed by a Village Councillor
              and a Priest or Pastor from your local church.
            </p>
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-blue-300 uppercase tracking-wider">Witness by Village Councillor</h3>
              <div>
                <label className="label">Councillor Full Name</label>
                <input name="councillor_name" className="input-field"
                  placeholder="Village Councillor's name" value={form.councillor_name} onChange={change} />
              </div>
              <div>
                <label className="label">Councillor Phone</label>
                <input type="tel" name="councillor_phone" className="input-field"
                  placeholder="+675 7XXX XXXX" value={form.councillor_phone} onChange={change} />
              </div>
            </div>
            <div className="divider" />
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-blue-300 uppercase tracking-wider">Witness by Priest / Pastor</h3>
              <div>
                <label className="label">Priest / Pastor Full Name</label>
                <input name="priest_pastor_name" className="input-field"
                  placeholder="Priest or Pastor's name" value={form.priest_pastor_name} onChange={change} />
              </div>
              <div>
                <label className="label">Priest / Pastor Phone</label>
                <input type="tel" name="priest_pastor_phone" className="input-field"
                  placeholder="+675 7XXX XXXX" value={form.priest_pastor_phone} onChange={change} />
              </div>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 text-xs text-blue-200/70">
              <strong className="text-blue-300">Note:</strong> LLG President endorsement will be completed
              digitally via the LLG President portal after your application is submitted.
            </div>
          </div>
        )}

        {/* ── Step 3: Institution ── */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white mb-4">Institution Details</h2>
            <div>
              <label className="label">Institution Name *</label>
              <select name="institution_name" required className="select-field"
                value={form.institution_name} onChange={change}>
                <option value="">Select institution</option>
                {INSTITUTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <p className="text-xs text-yellow-300/80 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2">
              📎 Copy of the Acceptance / Offer Letter must be enclosed with your application.
            </p>
            {form.institution_name === 'Other (specify below)' && (
              <div>
                <label className="label">Specify Institution Name *</label>
                <input name="institution_name" required className="input-field"
                  placeholder="Full institution name" onChange={change} />
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Location</label>
                <input name="institution_location" className="input-field"
                  placeholder="e.g. Port Moresby" value={form.institution_location} onChange={change} />
              </div>
              <div>
                <label className="label">Type</label>
                <select name="institution_type" className="select-field"
                  value={form.institution_type} onChange={change}>
                  <option value="">Select</option>
                  <option value="University">University</option>
                  <option value="College">College</option>
                  <option value="TVET">TVET / Technical</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Course / Programme *</label>
              <input name="course" required className="input-field"
                placeholder="e.g. Bachelor of Nursing" value={form.course} onChange={change} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">Year of Study</label>
                <select name="year_of_study" className="select-field"
                  value={form.year_of_study} onChange={change}>
                  <option value="">Year</option>
                  {[1,2,3,4,5,6].map((y) => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Academic Year</label>
                <input name="academic_year" className="input-field"
                  placeholder="2025" value={form.academic_year} onChange={change} />
              </div>
              <div>
                <label className="label">Student ID No.</label>
                <input name="student_id_no" className="input-field"
                  placeholder="Your student ID" value={form.student_id_no} onChange={change} />
              </div>
            </div>
            <div className="divider" />
            <p className="text-xs text-blue-300/70">Payment Details (for DDA direct payment to institution)</p>
            <div>
              <label className="label">Fee Amount Requested (K)</label>
              <input type="number" name="fee_amount" className="input-field"
                placeholder="e.g. 1000" value={form.fee_amount} onChange={change} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Institution Bank</label>
                <input name="institution_bank" className="input-field"
                  placeholder="e.g. BSP" value={form.institution_bank} onChange={change} />
              </div>
              <div>
                <label className="label">Institution Account No.</label>
                <input name="institution_account" className="input-field"
                  placeholder="Account number" value={form.institution_account} onChange={change} />
              </div>
            </div>
          </div>
        )}

        {/* ── Step 4: Review & Submit ── */}
        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-white mb-4">Review & Submit</h2>
            <ReviewRow label="Name of Student"   value={form.student_full_name} />
            <ReviewRow label="Village"           value={form.village} />
            <ReviewRow label="LLG"               value={llgs.find((l) => String(l.id) === String(form.llg_id))?.name} />
            <ReviewRow label="Ward"              value={form.ward} />
            <ReviewRow label="Phone"             value={form.phone} />
            <ReviewRow label="NID"               value={form.nid} />
            <div className="divider" />
            <ReviewRow label="Name of Father"    value={form.father_name} />
            <ReviewRow label="Name of Mother"    value={form.mother_name} />
            <ReviewRow label="Parents Reside in" value={form.parents_reside_in} />
            <ReviewRow label="Occupation"        value={form.occupation_of_parents} />
            <div className="divider" />
            <ReviewRow label="Village Councillor" value={form.councillor_name} />
            <ReviewRow label="Councillor Phone"  value={form.councillor_phone} />
            <ReviewRow label="Priest / Pastor"   value={form.priest_pastor_name} />
            <ReviewRow label="Priest/Pastor Ph"  value={form.priest_pastor_phone} />
            <div className="divider" />
            <ReviewRow label="Institution"       value={form.institution_name} />
            <ReviewRow label="Course"            value={form.course} />
            <ReviewRow label="Year of Study"     value={form.year_of_study ? `Year ${form.year_of_study}` : undefined} />
            <ReviewRow label="Academic Year"     value={form.academic_year} />
            <ReviewRow label="Fee Amount"        value={form.fee_amount ? `K${Number(form.fee_amount).toLocaleString()}` : undefined} />
            <div className="divider" />
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-sm text-red-200/80">
              <strong className="text-red-300 block mb-1">⚠ Warning</strong>
              Those who lie will be liable for prosecution and they or other children of their parents
              will never benefit from the scheme.
            </div>
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 text-sm text-yellow-200/80">
              By submitting, I declare that all information provided is true and correct.
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6 pt-5 border-t border-white/10">
          {step > 0 ? (
            <button onClick={prev} className="btn-secondary">← Back</button>
          ) : <div />}

          {step < 4 ? (
            <button onClick={next} disabled={
              (step === 0 && (!form.student_full_name || !form.llg_id || !form.village)) ||
              (step === 3 && (!form.institution_name || !form.course))
            } className="btn-primary">
              Next →
            </button>
          ) : (
            <button onClick={submit} disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting…' : 'Submit Application'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ReviewRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4">
      <span className="text-sm text-blue-200/60">{label}</span>
      <span className="text-sm text-white font-medium text-right">{value}</span>
    </div>
  );
}
