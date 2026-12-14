import { contentFields } from './siteContent';
const o=s=>s.split('|');
export const F={
properties:[['title'],['propertyId'],['slug'],['short','textarea'],['description','textarea'],['developer'],['category','select',o('Residential|Commercial')],['propertyType','select',o('Apartment|Flat|Villa|Plot|Office|Shop|Other')],['listing','select',o('New Project|Resale|Rental')],['location'],['city'],['state'],['pin'],['price','number'],['priceLabel'],['area'],['bhk'],['floor'],['possession','select',o('Ready to Move|Under Construction')],['amenities','textarea'],['specifications','textarea'],['images','list'],['tourVideo','list'],['imageAlt'],['rera'],['reraNotes'],['featured','select',o('No|Yes')],['status','select',o('Draft|Published|On Hold|Sold')],['seoTitle'],['seoDescription','textarea']],
leads:[['name'],['mobile'],['email'],['property'],['budget'],['location'],['visitDate','date'],['message','textarea'],['source'],['status','select',o('New|Contacted|Interested|Follow-up|Site Visit Planned|Booked|Lost')],['notes','textarea'],['followUp','date'],['lostReason']],
visits:[['name'],['mobile'],['property'],['date','date'],['time'],['status','select',o('Scheduled|Completed|Cancelled|Rescheduled')],['notes','textarea']],
content:contentFields
};
