export type MoitRoundMode = 'round6' | 'both' | 'round6_or_12';

export interface MoitSubItem {
  code: string;
  label: string;
}

export interface MoitCriterion {
  id: string;
  title: string;
  roundMode: MoitRoundMode;
  roundLabel: string;
  round6Period?: string;
  round12Period?: string;
  round6SubItems: MoitSubItem[];
  round12SubItems: MoitSubItem[];
  round6Topics: string[];
  round12Topics: string[];
  note?: string;
}

export const MOIT_COUNT_2027 = 20;
export const MOIT_COUNT_2026 = 22;

export const MOIT_DESCRIPTIONS_2569: Record<string, string> = {
  'MOIT 1': 'หน่วยงานมีการวางระบบโดยการกำหนดมาตรการการเผยแพร่ข้อมูลต่อสาธารณะ ผ่านเว็บไซต์ของหน่วยงาน',
  'MOIT 2': 'หน่วยงานมีการเปิดเผยข้อมูลข่าวสารที่เป็นปัจจุบัน',
  'MOIT 3': 'หน่วยงานมีรายงานการวิเคราะห์ผลการจัดซื้อจัดจ้างและการจัดหาพัสดุ ประจำปีงบประมาณ พ.ศ. 2568',
  'MOIT 4': 'หน่วยงานมีการวางระบบการจัดซื้อจัดจ้างและการจัดหาพัสดุ ประจำปีงบประมาณ พ.ศ. 2569',
  'MOIT 5': 'หน่วยงานมีการสรุปผลการจัดซื้อจัดจ้างและการจัดหาพัสดุรายเดือน ประจำปีงบประมาณ พ.ศ. 2569',
  'MOIT 6': 'ผู้บริหารแสดงนโยบายการบริหารและพัฒนาทรัพยากรบุคคล',
  'MOIT 7': 'หน่วยงานมีการรายงานการประเมินผลการปฏิบัติราชการของบุคลากร และเปิดเผยผลการปฏิบัติราชการระดับดีเด่นและดีมาก',
  'MOIT 8': 'หน่วยงานมีการอบรมให้ความรู้แก่เจ้าหน้าที่เกี่ยวกับการเสริมสร้างจริยธรรมและการรักษาวินัย',
  'MOIT 9': 'หน่วยงานมีแนวปฏิบัติการจัดการเรื่องร้องเรียน และช่องทางการร้องเรียน',
  'MOIT 10': 'หน่วยงานมีสรุปผลการดำเนินงานเรื่องร้องเรียน (การปฏิบัติงาน/การให้บริการ และเรื่องร้องเรียนทุจริต)',
  'MOIT 11': 'หน่วยงานเปิดโอกาสให้ผู้มีส่วนได้ส่วนเสียมีส่วนร่วมในการดำเนินงานตามภารกิจ',
  'MOIT 12': 'หน่วยงานมีมาตรการ "การป้องกันการรับสินบน" ที่เป็นระบบ',
  'MOIT 13': 'หน่วยงานประเมินการดำเนินการตามเกณฑ์จริยธรรมการจัดซื้อจัดหาและการส่งเสริมการขายยาและเวชภัณฑ์',
  'MOIT 14': 'หน่วยงานมีแนวทางปฏิบัติและขั้นตอนการขออนุญาตยืมทรัพย์สินของราชการไปใช้ปฏิบัติงาน',
  'MOIT 15': 'หน่วยงานมีแผนปฏิบัติการป้องกัน ปราบปรามการทุจริตและประพฤติมิชอบ และแผนส่งเสริมคุณธรรม',
  'MOIT 16': 'หน่วยงานมีรายงานผลการดำเนินงานตามแผนป้องกันการทุจริตและแผนส่งเสริมคุณธรรม',
  'MOIT 17': 'หน่วยงานมีการประเมินความเสี่ยงการทุจริต ประจำปีงบประมาณ พ.ศ. 2569 อย่างเป็นระบบ',
  'MOIT 18': 'หน่วยงานมีการปฏิบัติตามมาตรการป้องกันการทุจริต (การควบคุมความเสี่ยงการทุจริต)',
  'MOIT 19': 'หน่วยงานมีการรายงานผลการส่งเสริมการปฏิบัติตามประมวลจริยธรรม (เรี่ยไร และการให้/รับของขวัญ)',
  'MOIT 20': 'หน่วยงานมีส่วนร่วมในกิจกรรมวันต่อต้านคอร์รัปชันสากล (ประเทศไทย)',
  'MOIT 21': 'หน่วยงานมีการเผยแพร่เจตจำนงสุจริต และนโยบายที่เคารพสิทธิมนุษยชนและศักดิ์ศรีของผู้ปฏิบัติงาน',
  'MOIT 22': 'หน่วยงานมีแนวปฏิบัติที่เคารพสิทธิมนุษยชนและศักดิ์ศรีของผู้ปฏิบัติงาน และรายงานการป้องกันแก้ไขปัญหาการล่วงละเมิดทางเพศ',
};

type RawCriterion = Omit<MoitCriterion, 'round6Topics' | 'round12Topics'>;

const RAW_CRITERIA: Record<string, RawCriterion> = {
  'MOIT 1': {
    id: 'MOIT 1',
    title: 'หน่วยงานมีการวางระบบโดยการกำหนดมาตรการการเผยแพร่ข้อมูลต่อสาธารณะผ่านเว็บไซต์ของหน่วยงาน',
    roundMode: 'round6',
    roundLabel: 'รอบ 6 เดือน เท่านั้น',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความขออนุญาตเผยแพร่คำสั่ง/ประกาศกรอบแนวทางการเผยแพร่ข้อมูลฯ (ปีงบประมาณ พ.ศ. 2570)' },
      { code: '1.2', label: 'คำสั่ง / ประกาศ กำหนดกรอบแนวทางการเผยแพร่ข้อมูลต่อสาธารณะผ่านเว็บไซต์ของหน่วยงาน' },
      { code: '1.3', label: 'กรอบแนวทางการเผยแพร่ข้อมูลต่อสาธารณะผ่านเว็บไซต์ของหน่วยงาน (ปีงบประมาณ พ.ศ. 2570)' },
      { code: '2.1', label: 'บันทึกข้อความรับทราบและขออนุญาตเผยแพร่รายงานผลการกำกับติดตามฯ ปีที่ผ่านมา (ปีงบประมาณ พ.ศ. 2569)' },
      { code: '2.2', label: 'รายงานผลการกำกับติดตามการเผยแพร่ข้อมูลต่อสาธารณะผ่านเว็บไซต์ของหน่วยงาน (ปีงบประมาณ พ.ศ. 2569)' },
    ],
    round12SubItems: [],
  },
  'MOIT 2': {
    id: 'MOIT 2',
    title: 'ข้อมูลโครงสร้าง หน้าที่ และอำนาจของหน่วยงาน',
    roundMode: 'round6',
    roundLabel: 'รอบ 6 เดือน เท่านั้น',
    round6SubItems: [
      { code: '1.1', label: 'แผนผังโครงสร้างการแบ่งส่วนราชการของหน่วยงาน (ตำแหน่งที่สำคัญและการแบ่งส่วนงานภายใน)' },
      { code: '1.2', label: 'ข้อมูลเฉพาะที่อธิบายถึงหน้าที่และอำนาจของหน่วยงานตามกฎหมายจัดตั้ง หรือกฎหมายอื่นที่เกี่ยวข้อง' },
    ],
    round12SubItems: [],
  },
  'MOIT 3': {
    id: 'MOIT 3',
    title: 'ข้อมูลผู้บริหาร',
    roundMode: 'round6',
    roundLabel: 'รอบ 6 เดือน เท่านั้น',
    round6SubItems: [
      { code: '1.1', label: 'ข้อมูลผู้บริหารสูงสุดและผู้ดำรงตำแหน่งทางการบริหารที่เป็นปัจจุบัน ครบ 4 รายการ (รูปถ่าย, ชื่อ-นามสกุล, ตำแหน่ง, ช่องทางการติดต่อ)' },
    ],
    round12SubItems: [],
  },
  'MOIT 4': {
    id: 'MOIT 4',
    title: 'ข้อมูลการติดต่อและช่องทางการสอบถามของหน่วยงาน',
    roundMode: 'round6',
    roundLabel: 'รอบ 6 เดือน เท่านั้น',
    round6SubItems: [
      { code: '1.1', label: 'ข้อมูลการติดต่อของหน่วยงานครบ 4 รายการ (ที่อยู่, หมายเลขโทรศัพท์, e-mail กลาง, แผนที่ตั้ง)' },
      { code: '1.2', label: 'ช่องทางการรับฟังความคิดเห็นที่บุคคลภายนอกสามารถแสดงความคิดเห็นต่อการดำเนินงาน' },
    ],
    round12SubItems: [],
  },
  'MOIT 5': {
    id: 'MOIT 5',
    title: 'ข่าวประชาสัมพันธ์ของหน่วยงาน',
    roundMode: 'both',
    roundLabel: 'รอบ 6 เดือน และ รอบ 12 เดือน',
    round6Period: '1 ต.ค. 2569 - 26 มี.ค. 2570',
    round12Period: '1 ต.ค. 2569 - 30 ก.ค. 2570 (10 เดือน)',
    round6SubItems: [
      { code: '1.1', label: 'ข่าวสารการดำเนินงานตามหน้าที่/ภารกิจหลัก (1 ต.ค. 2569 - 26 มี.ค. 2570)' },
      { code: '1.2', label: 'ข่าวสารการพัฒนาองค์กรที่เกี่ยวข้องกับการประเมิน ITA (รอบ 6 เดือน)' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'ข่าวสารการดำเนินงานตามหน้าที่/ภารกิจหลัก (1 ต.ค. 2569 - 30 ก.ค. 2570)' },
      { code: '1.2', label: 'ข่าวสารการพัฒนาองค์กรที่เกี่ยวข้องกับการประเมิน ITA (รอบ 12 เดือน)' },
    ],
  },
  'MOIT 6': {
    id: 'MOIT 6',
    title: 'แผนและความก้าวหน้าในการดำเนินงานและการใช้งบประมาณประจำปีงบประมาณ พ.ศ. 2570',
    roundMode: 'both',
    roundLabel: 'รอบ 6 เดือน และ รอบ 12 เดือน',
    round6Period: '1 ต.ค. 2569 - 26 มี.ค. 2570',
    round12Period: '1 ต.ค. 2569 - 30 ก.ค. 2570',
    round6SubItems: [
      { code: '1.1', label: 'แผนการดำเนินงานตามภารกิจ (ต.ค. 2569 - มี.ค. 2570)' },
      { code: '1.2', label: 'ข้อมูลความก้าวหน้าในการดำเนินงานและการใช้จ่ายงบประมาณ (1 ต.ค. 2569 - 26 มี.ค. 2570)' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'แผนการดำเนินงานตามภารกิจ (ต.ค. 2569 - ก.ย. 2570)' },
      { code: '1.2', label: 'ข้อมูลความก้าวหน้าในการดำเนินงานและการใช้จ่ายงบประมาณ (1 ต.ค. 2569 - 30 ก.ค. 2570)' },
    ],
  },
  'MOIT 7': {
    id: 'MOIT 7',
    title: 'คู่มือหรือแนวทางการปฏิบัติงานของเจ้าหน้าที่ และคู่มือหรือแนวทางการขอรับบริการสำหรับผู้รับบริการหรือผู้มาติดต่อ',
    roundMode: 'round6',
    roundLabel: 'รอบ 6 เดือน เท่านั้น',
    round6SubItems: [
      { code: '1.1', label: 'คู่มือการปฏิบัติงานตามภารกิจหลักและภารกิจสนับสนุนของเจ้าหน้าที่' },
    ],
    round12SubItems: [],
    note: 'หมายเหตุ: รพ.ศูนย์/รพ.ทั่วไป/รพ.ชุมชน ไม่ต้องดำเนินการข้อ 2 คู่มือขอรับบริการตาม พ.ร.บ.อำนวยความสะดวกฯ',
  },
  'MOIT 8': {
    id: 'MOIT 8',
    title: 'หน่วยงานมีการสรุปผลการจัดซื้อจัดจ้างและการจัดหาพัสดุรายเดือน ประจำปีงบประมาณ พ.ศ. 2570',
    roundMode: 'both',
    roundLabel: 'รอบ 6 เดือน และ รอบ 12 เดือน',
    round6Period: '6 link: ต.ค. 2569 - มี.ค. 2570',
    round12Period: '4 link: เม.ย. 2570 - ก.ค. 2570',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความรับทราบแบบ สขร. 1 รอบ 6 เดือนและขออนุญาตเผยแพร่' },
      { code: '1.2', label: 'แบบสรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน (แบบ สขร. 1) ต.ค. 2569 - มี.ค. 2570' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'บันทึกข้อความรับทราบแบบ สขร. 1 รอบ 12 เดือนและขออนุญาตเผยแพร่' },
      { code: '1.2', label: 'แบบสรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน (แบบ สขร. 1) เม.ย. 2570 - ก.ค. 2570' },
    ],
  },
  'MOIT 9': {
    id: 'MOIT 9',
    title: 'ผู้บริหารแสดงนโยบายการบริหารและพัฒนาทรัพยากรบุคคล',
    roundMode: 'round6_or_12',
    roundLabel: 'รอบ 6 เดือน / รอบ 12 เดือน',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความและนโยบายการบริหารทรัพยากรบุคคล (ใช้บังคับปีงบประมาณ พ.ศ. 2570)' },
      { code: '1.2', label: 'บันทึกข้อความและแผนการบริหารทรัพยากรบุคคลของหน่วยงาน ประจำปีงบประมาณ พ.ศ. 2570' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'บันทึกข้อความและนโยบายการบริหารทรัพยากรบุคคล (กรณีไม่ได้ดำเนินการในรอบ 6 เดือน)' },
      { code: '1.2', label: 'บันทึกข้อความและแผนการบริหารทรัพยากรบุคคลของหน่วยงาน ประจำปีงบ 2570 (กรณีไม่ได้ดำเนินการในรอบ 6 เดือน)' },
    ],
    note: 'หากดำเนินการรอบ 6 เดือนแล้ว รอบ 12 เดือนไม่ต้องดำเนินการ',
  },
  'MOIT 10': {
    id: 'MOIT 10',
    title: 'หน่วยงานมีแนวปฏิบัติการจัดการเรื่องร้องเรียน และช่องทางการร้องเรียน',
    roundMode: 'round6_or_12',
    roundLabel: 'รอบ 6 เดือน / รอบ 12 เดือน',
    round6SubItems: [
      { code: '1.1', label: 'คู่มือปฏิบัติการรับเรื่องร้องเรียนการทุจริตและประพฤติมิชอบ' },
      { code: '1.2', label: 'ช่องทางการร้องเรียนการทุจริตและประพฤติมิชอบผ่านเว็บไซต์/ไปรษณีย์/ช่องทางอื่น' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'คู่มือปฏิบัติการรับเรื่องร้องเรียนการทุจริตและประพฤติมิชอบ (กรณีไม่ได้ดำเนินการในรอบ 6 เดือน)' },
      { code: '1.2', label: 'ช่องทางการร้องเรียนการทุจริตและประพฤติมิชอบผ่านเว็บไซต์/ไปรษณีย์/ช่องทางอื่น (กรณีไม่ได้ดำเนินการในรอบ 6 เดือน)' },
    ],
    note: 'หากดำเนินการรอบ 6 เดือนแล้ว รอบ 12 เดือนไม่ต้องดำเนินการ',
  },
  'MOIT 11': {
    id: 'MOIT 11',
    title: 'ข้อมูลสถิติเรื่องร้องเรียนการทุจริตและประพฤติมิชอบ',
    roundMode: 'both',
    roundLabel: 'รอบ 6 เดือน และ รอบ 12 เดือน',
    round6Period: '1 ต.ค. 2569 - 26 มี.ค. 2570',
    round12Period: '1 ต.ค. 2569 - 30 ก.ค. 2570',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความรับทราบรายงานสรุปผลเรื่องร้องเรียนฯ รอบ 6 เดือน' },
      { code: '1.2', label: 'ข้อมูลสถิติและรายงานสรุปผลเรื่องร้องเรียนฯ (อยู่ระหว่างดำเนินการ, แล้วเสร็จ, ทั้งหมด, วิเคราะห์ปัญหา, แนวทางแก้ไข)' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'บันทึกข้อความรับทราบรายงานสรุปผลเรื่องร้องเรียนฯ รอบ 12 เดือน' },
      { code: '1.2', label: 'ข้อมูลสถิติและรายงานสรุปผลเรื่องร้องเรียนฯ รอบ 12 เดือน (1 ต.ค. 2569 - 30 ก.ค. 2570)' },
    ],
  },
  'MOIT 12': {
    id: 'MOIT 12',
    title: 'ผลการเปิดโอกาสให้มีส่วนร่วมในการดำเนินงาน ประจำปีงบประมาณ พ.ศ. 2570',
    roundMode: 'round6_or_12',
    roundLabel: 'รอบ 6 เดือน / รอบ 12 เดือน',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความอนุมัติและโครงการ/กิจกรรมเปิดโอกาสให้ผู้มีส่วนได้ส่วนเสียมีส่วนร่วม' },
      { code: '1.2', label: 'รายงานผู้บริหารรับทราบผลการประชุม/การมีส่วนร่วมและนำไปปรับปรุงพัฒนา' },
      { code: '1.3', label: 'ภาพกิจกรรมเปิดโอกาสให้มีส่วนร่วม (ระบุวัน เวลา สถานที่จัดกิจกรรมชัดเจน)' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'บันทึกข้อความอนุมัติและโครงการ/กิจกรรมเปิดโอกาสให้มีส่วนร่วม (กรณีไม่ได้ดำเนินการในรอบ 6 เดือน)' },
      { code: '1.2', label: 'รายงานผู้บริหารรับทราบผลการประชุม/การมีส่วนร่วมและนำไปปรับปรุงพัฒนา' },
      { code: '1.3', label: 'ภาพกิจกรรมเปิดโอกาสให้มีส่วนร่วม (ระบุวัน เวลา สถานที่จัดกิจกรรมชัดเจน)' },
    ],
    note: 'หากดำเนินการรอบ 6 เดือนแล้ว รอบ 12 เดือนไม่ต้องดำเนินการ',
  },
  'MOIT 13': {
    id: 'MOIT 13',
    title: 'หน่วยงานจัดทำแนวทางปฏิบัติของหน่วยงาน ในปีงบประมาณ พ.ศ. 2570 ตามประกาศกระทรวงสาธารณสุข เรื่อง เกณฑ์จริยธรรมการจัดซื้อจัดหาและการส่งเสริมการขายยาและเวชภัณฑ์ที่มิใช่ยา ของกระทรวงสาธารณสุข พ.ศ. 2564',
    roundMode: 'round6_or_12',
    roundLabel: 'รอบ 6 เดือน / รอบ 12 เดือน',
    round6SubItems: [
      { code: '1.1', label: 'หลักฐานการเผยแพร่ประกาศกระทรวงสาธารณสุข พ.ศ. 2564 บนเว็บไซต์' },
      { code: '1.2', label: 'แนวทางปฏิบัติของหน่วยงาน ปีงบ 2570 ตามประกาศกระทรวงสาธารณสุข พ.ศ. 2564 บนเว็บไซต์' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'หลักฐานการเผยแพร่ประกาศกระทรวงสาธารณสุข พ.ศ. 2564 บนเว็บไซต์ (กรณีไม่ได้ดำเนินการในรอบ 6 เดือน)' },
      { code: '1.2', label: 'แนวทางปฏิบัติของหน่วยงาน ปีงบ 2570 ตามประกาศฯ บนเว็บไซต์ (กรณีไม่ได้ดำเนินการในรอบ 6 เดือน)' },
    ],
    note: 'หากดำเนินการรอบ 6 เดือนแล้ว รอบ 12 เดือนไม่ต้องดำเนินการ',
  },
  'MOIT 14': {
    id: 'MOIT 14',
    title: 'หน่วยงานมีมาตรการ “การป้องกันการรับสินบน”',
    roundMode: 'round6',
    roundLabel: 'รอบ 6 เดือน เท่านั้น',
    round6SubItems: [
      { code: '1.1', label: 'หลักฐานการเผยแพร่ประกาศ สธ. เรื่อง การป้องกันการขัดกันระหว่างประโยชน์ส่วนบุคคลกับประโยชน์ส่วนรวม (COI)' },
      { code: '1.2', label: 'Infographic มาตรการป้องกันการรับสินบน 1 แผ่น (ครบ 4 QR Code: ประกาศ COI, มาตรา 126, มาตรา 127, มาตรา 128)' },
      { code: '1.3', label: 'หลักฐานการเผยแพร่ Infographic (ครบ 4 QR Code) บนเว็บไซต์' },
    ],
    round12SubItems: [],
  },
  'MOIT 15': {
    id: 'MOIT 15',
    title: 'หน่วยงานมีแผนปฏิบัติการป้องกัน ปราบปรามการทุจริตและประพฤติมิชอบ และแผนปฏิบัติการส่งเสริมคุณธรรมของชมรมจริยธรรมของหน่วยงานในสังกัดสำนักงานปลัดกระทรวงสาธารณสุข ราชการบริหารส่วนภูมิภาค ประจำปีงบประมาณ พ.ศ. 2570',
    roundMode: 'round6',
    roundLabel: 'รอบ 6 เดือน เท่านั้น',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความและแผนปฏิบัติการป้องกัน ปราบปรามการทุจริตฯ ปีงบ 2570 (ลงนามภายใน 30 พ.ย. 2569)' },
      { code: '1.2', label: 'คำสั่งแต่งตั้งคณะทำงาน บันทึกข้อความ และแผนปฏิบัติการส่งเสริมคุณธรรมของชมรมจริยธรรมฯ ปีงบ 2570' },
    ],
    round12SubItems: [],
  },
  'MOIT 16': {
    id: 'MOIT 16',
    title: 'หน่วยงานมีรายงานผลการดำเนินงานตามแผนปฏิบัติการป้องกัน ปราบปรามการทุจริตและประพฤติมิชอบ ประจำปีงบประมาณ พ.ศ. 2570',
    roundMode: 'both',
    roundLabel: 'รอบ 6 เดือน และ รอบ 12 เดือน',
    round6Period: '1 ต.ค. 2569 - 26 มี.ค. 2570',
    round12Period: '27 มี.ค. 2570 - 30 ก.ค. 2570',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความผู้บริหารลงนามรับทราบรายงาน รอบ 6 เดือน' },
      { code: '1.2', label: 'รูปเล่มรายงานผลการดำเนินงานฯ รอบ 6 เดือน (ปกหน้า, คำนำ, สารบัญ, บทที่ 1-3, บรรณานุกรม, ภาคผนวก, ปกหลัง)' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'บันทึกข้อความผู้บริหารลงนามรับทราบรายงาน รอบ 12 เดือน' },
      { code: '1.2', label: 'รูปเล่มรายงานผลการดำเนินงานฯ รอบ 12 เดือน (ปกหน้า, คำนำ, สารบัญ, บทที่ 1-3, บรรณานุกรม, ภาคผนวก, ปกหลัง)' },
    ],
  },
  'MOIT 17': {
    id: 'MOIT 17',
    title: 'หน่วยงานมีการรายงานผลตามแผนปฏิบัติการส่งเสริมคุณธรรมของชมรมจริยธรรมของหน่วยงานในสังกัดสำนักงานปลัดกระทรวงสาธารณสุข ราชการบริหารส่วนภูมิภาค ประจำปีงบประมาณ พ.ศ. 2570',
    roundMode: 'both',
    roundLabel: 'รอบ 6 เดือน และ รอบ 12 เดือน',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความขอความเห็นชอบรายงานผลการจัดกิจกรรม “พอเพียง มีวินัย ลดขยะจากต้นทาง”' },
      { code: '1.2', label: 'แบบรายงานผลกิจกรรม “พอเพียง มีวินัย ลดขยะจากต้นทาง”' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'บันทึกข้อความขอความเห็นชอบรายงานผลตามแผนปฏิบัติการส่งเสริมคุณธรรมฯ รอบ 12 เดือน' },
      { code: '1.2', label: 'แบบรายงานผลการปฏิบัติการส่งเสริมคุณธรรมของชมรมจริยธรรมฯ รอบ 12 เดือน' },
    ],
  },
  'MOIT 18': {
    id: 'MOIT 18',
    title: 'การประเมินความเสี่ยงการทุจริตในหน่วยงาน ประจำปีงบประมาณ พ.ศ. 2570',
    roundMode: 'both',
    roundLabel: 'รอบ 6 เดือน และ รอบ 12 เดือน',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความอนุมัติแผนบริหารความเสี่ยงการทุจริต' },
      { code: '1.2', label: 'รายงานแผนบริหารความเสี่ยงการทุจริต (วิเคราะห์และจัดทำแผนทั้ง 8 ขั้นตอน)' },
      { code: '1.3', label: 'บันทึกข้อความคำสั่ง/ข้อสั่งการ/ประกาศและขออนุญาตเผยแพร่' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'บันทึกข้อความรับทราบรายงานผลการดำเนินงานตามแผนบริหารความเสี่ยงการทุจริต' },
      { code: '1.2', label: 'รายงานผลการดำเนินงานตามแผนบริหารความเสี่ยงการทุจริต รอบ 12 เดือน' },
    ],
  },
  'MOIT 19': {
    id: 'MOIT 19',
    title: 'หน่วยงานมีการรายงานผลการส่งเสริมการปฏิบัติตามประมวลจริยธรรมข้าราชการพลเรือน : กรณีการเรี่ยไรและกรณีการให้หรือรับของขวัญหรือประโยชน์อื่นใด ประจำปีงบประมาณ พ.ศ. 2570',
    roundMode: 'both',
    roundLabel: 'รอบ 6 เดือน และ รอบ 12 เดือน',
    round6Period: '1 ต.ค. 2569 - 26 มี.ค. 2570',
    round12Period: '1 ต.ค. 2569 - 30 ก.ค. 2570',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความผู้บริหารรับทราบรายงานฯ รอบ 6 เดือน' },
      { code: '1.2', label: 'รายงานที่พิมพ์ (Print) จากระบบ MSRS รอบ 6 เดือน' },
    ],
    round12SubItems: [
      { code: '1.1', label: 'รายงานที่พิมพ์ (Print) จากระบบ MSRS รอบ 12 เดือน' },
      { code: '1.2', label: 'บันทึกข้อความผู้บริหารรับทราบรายงานฯ รอบ 12 เดือน' },
    ],
  },
  'MOIT 20': {
    id: 'MOIT 20',
    title: 'หน่วยงานมีการเผยแพร่เจตจำนงสุจริตของการปฏิบัติหน้าที่ราชการ และนโยบายที่เคารพสิทธิมนุษยชนและศักดิ์ศรีของผู้ปฏิบัติงานและของผู้บริหารต่อสาธารณชน',
    roundMode: 'round6',
    roundLabel: 'รอบ 6 เดือน เท่านั้น',
    round6SubItems: [
      { code: '1.1', label: 'บันทึกข้อความ 1 ฉบับ ลงนามในประกาศเจตนารมณ์ 3 ฉบับ (MOPH Together Against Corruption, No Gift Policy, ป้องกันการล่วงละเมิด/คุกคามทางเพศ)' },
      { code: '1.2', label: 'กิจกรรมประกาศเจตนารมณ์ต่อสาธารณชน (ภายใน 26 มี.ค. 2570)' },
      { code: '1.3', label: 'ภาพถ่ายกิจกรรมประกาศเจตนารมณ์ (ระบุวัน เวลา สถานที่จัดกิจกรรมชัดเจน)' },
    ],
    round12SubItems: [],
  },
};

const PUBLISH_FORM_LABEL = 'แบบฟอร์มเผยแพร่ข้อมูลต่อสาธารณะผ่านเว็บไซต์ของหน่วยงาน';

function withPublishForm(subItems: MoitSubItem[]): MoitSubItem[] {
  if (subItems.length === 0) return [];
  const lastCode = subItems[subItems.length - 1].code;
  const parts = lastCode.split('.').map((n) => parseInt(n, 10));
  const nextCode =
    parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])
      ? parts[0] === 1
        ? `1.${parts[1] + 1}`
        : `${parts[0] + 1}.1`
      : `${subItems.length + 1}.1`;

  return [...subItems, { code: nextCode, label: PUBLISH_FORM_LABEL }];
}

export const MOIT_CRITERIA: Record<string, MoitCriterion> = Object.fromEntries(
  Object.entries(RAW_CRITERIA).map(([id, item]) => {
    const round6SubItems = withPublishForm(item.round6SubItems);
    const round12SubItems = withPublishForm(item.round12SubItems);
    return [
      id,
      {
        ...item,
        round6SubItems,
        round12SubItems,
        round6Topics: round6SubItems.map((s) => `${s.code} ${s.label}`),
        round12Topics: round12SubItems.map((s) => `${s.code} ${s.label}`),
      },
    ];
  })
);

export const MOIT_DESCRIPTIONS: Record<string, string> = Object.fromEntries(
  Object.entries(MOIT_CRITERIA).map(([id, item]) => [id, item.title])
);

export function getMoitCountForYear(fiscalYear?: string | number): number {
  const yearNum = Number(fiscalYear);
  if (Number.isFinite(yearNum) && yearNum >= 2500 && yearNum < 2570) {
    return MOIT_COUNT_2026;
  }
  return MOIT_COUNT_2027;
}

export function isMoitActiveForYear(moitId: string, fiscalYear?: string | number): boolean {
  const yearNum = Number(fiscalYear);
  if (Number.isFinite(yearNum) && yearNum >= 2500 && yearNum < 2570) {
    return true;
  }
  return !/^MOIT\s+(21|22)$/i.test(moitId);
}

/**
 * Checks whether a document title belongs to a specific sub-item (e.g. 1.1, 1.2, 2.1).
 * Supports titles with or without a space after the leading code (e.g. "1.3แบบฟอร์ม...").
 */
export function matchDocumentToSubItem(docTitle: string, subItem: MoitSubItem): boolean {
  const normalizedTitle = String(docTitle ?? '').trim();
  if (!normalizedTitle) return false;
  const escapedCode = subItem.code.replace(/\./g, '\\.');
  const codeRegex = new RegExp(`(?:^|\\s|\\[|\\()${escapedCode}(?!\\d|\\.)`);
  if (codeRegex.test(normalizedTitle)) return true;

  // Fallback: match significant label prefix if uploaded without numeric prefix
  const shortLabel = subItem.label.slice(0, 24).trim();
  return shortLabel.length >= 8 && normalizedTitle.includes(shortLabel);
}

/**
 * Extracts a leading dotted number code from a document title (e.g. "1.3" from "1.3แบบฟอร์ม...").
 */
export function extractLeadingCode(title: string): string | null {
  const match = String(title ?? '').trim().match(/^(\d+(?:\.\d+)*)(?!\d|\.)/);
  return match ? match[1] : null;
}

/**
 * Compares two strings using natural dotted-number ordering
 * (e.g. 1 < 1.1 < 1.2 < 1.3 < 1.10 < 2 < 2.1).
 */
export function compareByLeadingNumber(aStr: string, bStr: string): number {
  const splitSegments = (str: string): string[] =>
    String(str ?? '')
      .trim()
      .split(/(\d+(?:\.\d+)*)/)
      .filter(Boolean);

  const isDottedNum = (seg: string) => /^\d+(?:\.\d+)*$/.test(seg);

  const compareDotted = (aNum: string, bNum: string): number => {
    const partsA = aNum.split('.').map((n) => parseInt(n, 10));
    const partsB = bNum.split('.').map((n) => parseInt(n, 10));
    const maxLen = Math.max(partsA.length, partsB.length);
    for (let i = 0; i < maxLen; i++) {
      const va = partsA[i];
      const vb = partsB[i];
      if (va === undefined) return -1;
      if (vb === undefined) return 1;
      if (va !== vb) return va - vb;
    }
    return 0;
  };

  const segsA = splitSegments(aStr);
  const segsB = splitSegments(bStr);
  const len = Math.min(segsA.length, segsB.length);

  for (let i = 0; i < len; i++) {
    const sa = segsA[i];
    const sb = segsB[i];
    const aIsNum = isDottedNum(sa);
    const bIsNum = isDottedNum(sb);

    if (aIsNum && bIsNum) {
      const cmp = compareDotted(sa, sb);
      if (cmp !== 0) return cmp;
    } else if (aIsNum !== bIsNum) {
      return aIsNum ? -1 : 1;
    } else {
      const cmp = sa.toLowerCase().localeCompare(sb.toLowerCase(), 'th', { numeric: true });
      if (cmp !== 0) return cmp;
    }
  }

  return segsA.length - segsB.length;
}

/**
 * Returns the MOIT description with Buddhist Era years adjusted dynamically
 * for the selected fiscal year (MOPH ITA 2027 for >= 2570; 2569 baseline for < 2570).
 */
export function getMoitDescription(moitId: string, fiscalYear?: string | number): string {
  const yearNum = Number(fiscalYear);
  const isLegacyYear = Number.isFinite(yearNum) && yearNum >= 2500 && yearNum < 2570;

  if (isLegacyYear) {
    const legacyBase = MOIT_DESCRIPTIONS_2569[moitId];
    if (!legacyBase) return '';
    if (moitId === 'MOIT 3') {
      return legacyBase.replace(/พ\.ศ\.\s*2568/g, `พ.ศ. ${yearNum - 1}`);
    }
    return legacyBase.replace(/พ\.ศ\.\s*2569/g, `พ.ศ. ${yearNum}`);
  }

  const base = MOIT_DESCRIPTIONS[moitId];
  if (!base) return '';

  if (!Number.isFinite(yearNum) || yearNum < 2500) {
    return base;
  }

  return base
    .replace(/พ\.ศ\.\s*2570/g, `พ.ศ. ${yearNum}`)
    .replace(/พ\.ศ\.\s*2569/g, `พ.ศ. ${yearNum - 1}`);
}

export function getMoitCriterion(moitId: string, fiscalYear?: string | number): MoitCriterion | undefined {
  const yearNum = Number(fiscalYear);
  if (Number.isFinite(yearNum) && yearNum >= 2500 && yearNum < 2570) {
    return undefined;
  }
  return MOIT_CRITERIA[moitId];
}
