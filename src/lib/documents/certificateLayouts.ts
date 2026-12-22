import letterhead from '@/assets/certificate-letterhead.asset.json';
import msme from '@/assets/certificate-msme-white.asset.json';
import signature from '@/assets/certificate-signature-clean.asset.json';
import stamp from '@/assets/certificate-stamp-clean.asset.json';

export type CertificateLayout = 'portrait' | 'landscape';
export const certificateHtml = (layout: CertificateLayout) => {
  const landscape = layout === 'landscape';
  const width = landscape ? 1123 : 794;
  const height = landscape ? 794 : 1123;
  return `<div data-document-orientation="${layout}" style="width:${width}px;height:${height}px;box-sizing:border-box;padding:28px;background:#fff;color:#151515;font-family:Arial,sans-serif;position:relative;overflow:hidden">
  <div style="position:absolute;inset:28px;border:5px solid #32bada;background:transparent"></div>
  <div style="position:absolute;left:28px;right:28px;top:28px;height:5px;background:linear-gradient(90deg,#8644da,#df235c,#fa8428,#efd344,#81af5b)"></div>
  <div style="position:absolute;left:28px;right:28px;bottom:28px;height:5px;background:linear-gradient(90deg,#32bada,#8644da,#df235c,#fa8428)"></div>
  <div style="position:absolute;inset:39px;border:1px solid #4b89ed"></div>
  <div style="position:absolute;right:0;top:0;width:175px;height:120px;background:linear-gradient(135deg,#efd344,#81af5b);clip-path:polygon(0 0,100% 0,100% 100%)"></div>
  <div style="position:absolute;bottom:0;left:0;width:175px;height:105px;background:#32bada;clip-path:polygon(0 0,100% 100%,0 100%)"></div>
  <img src="${msme.url}" style="position:absolute;left:65px;top:65px;width:${landscape ? 100 : 105}px;height:120px;object-fit:contain" />
  <img src="${letterhead.url}" style="display:block;position:relative;width:${landscape ? 170 : 195}px;height:${landscape ? 150 : 172}px;object-fit:contain;margin:${landscape ? 40 : 44}px auto 0" />
  <h1 style="position:relative;text-align:center;font-family:Georgia,serif;font-size:${landscape ? 38 : 33}px;margin:20px 0 8px">CERTIFICATE OF COMPLETION</h1>
  <div style="width:350px;height:2px;background:#2946bd;margin:0 auto"></div>
  <p style="text-align:center;color:#555;margin:20px 0">This is to certify that</p>
  <div style="text-align:center;font-family:Georgia,serif;font-size:38px;font-weight:bold;font-style:italic;color:#12246c;max-width:80%;margin:24px auto;border-bottom:1px solid #888;padding-bottom:6px">{{recipient_name}}</div>
  <p style="text-align:center;font-size:15px;line-height:1.8;margin:24px ${landscape ? 105 : 48}px 0">has successfully completed the <strong>{{tenure}}</strong> internship in <strong>“{{position}}”</strong> with <strong>ByteKenji</strong>, from <strong>{{start_date}}</strong> to <strong>{{end_date}}</strong>. During this period, the intern demonstrated dedication, a strong willingness to learn, and sincerity in completing all assigned tasks and projects.</p>
  <p style="text-align:center;font-size:14px;font-style:italic;color:#555;margin-top:30px">We wish you great success in all your future endeavours.</p>
  <div style="position:absolute;left:75px;${landscape ? 'bottom:175px' : 'top:710px'};font-size:14px"><strong>Date:</strong> {{issue_date}}${landscape ? '<br />' : '</div><div style="position:absolute;right:75px;top:710px;font-size:14px">'}<strong>ID:</strong> {{reference_no}}</div>
  <div style="position:absolute;left:75px;bottom:${landscape ? 85 : 190}px"><img src="${signature.url}" style="display:block;width:110px;height:72px;object-fit:contain" /><strong style="font-size:14px">Founder (ByteKenji)</strong></div>
  <img src="${stamp.url}" style="position:absolute;${landscape ? 'left:calc(50% - 70px)' : 'right:205px'};bottom:${landscape ? 80 : 100}px;width:140px;height:140px;object-fit:contain" />
  <div style="position:absolute;right:75px;bottom:${landscape ? 100 : 130}px;text-align:center"><p style="font-size:11px;margin:0 0 8px">QR Verification</p>{{qr_code}}</div>
  <div style="position:absolute;${landscape ? 'left:0;right:0;text-align:center' : 'left:75px'};bottom:${landscape ? 55 : 105}px;color:#2946bd;font-size:13px">team@bytekenji.in &nbsp; | &nbsp; ByteKenji</div>
  </div>`;
};

export const documentDimensions = (html: string) => html.includes('data-document-orientation="landscape"')
  ? { width: 1123, height: 794, orientation: 'landscape' as const }
  : { width: 794, height: 1123, orientation: 'portrait' as const };

export const INTERNSHIP_STATUS_LABELS: Record<string, string> = { not_started: 'Not Started', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };
export const internshipValues = (record: { recipient_name: string; internship_field: string; branch: string; stream_program: string; institute: string; tenure: string; start_date: string; end_date: string }) => ({
 recipient_name: record.recipient_name, internship_field: record.internship_field, branch: record.branch, stream_program: record.stream_program, institute: record.institute, tenure: record.tenure, start_date: record.start_date, end_date: record.end_date,
});
