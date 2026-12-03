const db = require('../config/db');

exports.getDashboardOverview = async (req, res, next) => {
  try {
    const villageId = req.query.village_id ? Number(req.query.village_id) : null;
    const vFilter = villageId ? ' WHERE id = ?' : '';
    const vParams = villageId ? [villageId] : [];
    const subFilter = villageId ? ' WHERE village_id = ?' : '';

    const villages = await db.query(`SELECT * FROM villages${vFilter} ORDER BY id`, vParams);

    const totals = villages.reduce(
      (acc, v) => {
        acc.total_villages += 1;
        acc.total_households += Number(v.total_households || 0);
        acc.total_population += Number(v.total_population || 0);
        acc.male_population += Number(v.male_population || 0);
        acc.female_population += Number(v.female_population || 0);
        acc.children_count += Number(v.children_count || 0);
        acc.senior_citizens_count += Number(v.senior_citizens_count || 0);
        acc.farmers_count += Number(v.farmers_count || 0);
        acc.govt_employees_count += Number(v.govt_employees_count || 0);
        acc.dev_progress_sum += Number(v.development_progress || 0);
        return acc;
      },
      {
        total_villages: 0,
        total_households: 0,
        total_population: 0,
        male_population: 0,
        female_population: 0,
        children_count: 0,
        senior_citizens_count: 0,
        farmers_count: 0,
        govt_employees_count: 0,
        dev_progress_sum: 0
      }
    );

    const avgDevelopmentProgress = totals.total_villages
      ? Number((totals.dev_progress_sum / totals.total_villages).toFixed(1))
      : 0;

    const schemes = await db.query('SELECT * FROM welfare_schemes WHERE is_active = 1');
    const totalSchemes = schemes.length;
    const totalActiveBeneficiaries = schemes.reduce((s, x) => s + Number(x.active_beneficiaries || 0), 0);

    const applications = await db.query(`SELECT * FROM service_applications${subFilter}`, vParams);
    const pendingApplications = applications.filter((a) => ['Submitted', 'Under Review', 'Pending Documents', 'Forwarded to Official Portal'].includes(a.status)).length;
    const approvedApplications = applications.filter((a) => a.status === 'Approved').length;
    const rejectedApplications = applications.filter((a) => a.status === 'Rejected').length;

    const complaints = await db.query(`SELECT * FROM complaints${subFilter} ORDER BY created_at DESC`, vParams);
    const infraAssets = await db.query(`SELECT * FROM infrastructure_assets${subFilter}`, vParams);
    const trees = await db.query(`SELECT * FROM green_village_trees${subFilter}`, vParams);
    const healthFacilities = await db.query(`SELECT * FROM health_facilities${subFilter}`, vParams);
    const gisLocations = await db.query(`SELECT * FROM gis_locations${subFilter} LIMIT 30`, vParams);
    const notifications = await db.query(`SELECT * FROM notifications ORDER BY created_at DESC LIMIT 6`);
    const leadershipSql = villageId
      ? "SELECT * FROM village_leadership WHERE village_id = ? OR village_name = 'All Villages' OR designation IN ('MLA','MLC','ZPTC','District Collector','SP (District Police)','DSP','CI','SI','Tahsildar (MRO)','MPDO') ORDER BY id ASC"
      : 'SELECT * FROM village_leadership ORDER BY id ASC';
    const leadership = await db.query(leadershipSql, vParams);

    const totalTreesPlanted = trees.reduce((s, t) => s + Number(t.planted_count || 0), 0);
    const totalTreesSurviving = trees.reduce((s, t) => s + Number(t.surviving_count || 0), 0);

    // Chart datasets
    const populationByVillage = villages.map((v) => ({
      name: v.name,
      male: v.male_population,
      female: v.female_population,
      households: v.total_households,
      progress: v.development_progress
    }));

    const appStatusChart = [
      { name: 'Approved', value: approvedApplications, color: '#10b981' },
      { name: 'Pending / Review', value: pendingApplications, color: '#f59e0b' },
      { name: 'Rejected', value: rejectedApplications, color: '#ef4444' }
    ];

    const complaintCategoriesMap = {};
    complaints.forEach((c) => {
      complaintCategoriesMap[c.category] = (complaintCategoriesMap[c.category] || 0) + 1;
    });
    const complaintsByCategory = Object.entries(complaintCategoriesMap).map(([name, count]) => ({ name, count }));

    const facilityCounts = {
      roads_and_drains: infraAssets.filter((i) => i.category === 'Roads & Transportation').length,
      drinking_water: infraAssets.filter((i) => i.category === 'Drinking Water').length,
      electricity: infraAssets.filter((i) => i.category === 'Electricity').length,
      public_buildings: infraAssets.filter((i) => i.category === 'Public Buildings').length,
      health_centres: healthFacilities.length,
      total_facilities: infraAssets.length + healthFacilities.length
    };

    res.json({
      success: true,
      dbMode: db.getMode(),
      kpis: {
        total_villages: totals.total_villages,
        total_households: totals.total_households,
        total_population: totals.total_population,
        male_population: totals.male_population,
        female_population: totals.female_population,
        children_count: totals.children_count,
        senior_citizens_count: totals.senior_citizens_count,
        farmers_count: totals.farmers_count,
        govt_employees_count: totals.govt_employees_count,
        active_welfare_beneficiaries: totalActiveBeneficiaries,
        total_government_schemes: totalSchemes,
        total_public_complaints: complaints.length,
        pending_applications: pendingApplications,
        approved_applications: approvedApplications,
        rejected_applications: rejectedApplications,
        village_development_progress: avgDevelopmentProgress,
        available_public_facilities: facilityCounts.total_facilities,
        trees_planted: totalTreesPlanted,
        trees_surviving: totalTreesSurviving
      },
      facilityCounts,
      villages,
      charts: {
        populationByVillage,
        appStatusChart,
        complaintsByCategory,
        schemeBeneficiaries: schemes.slice(0, 7).map((s) => ({
          name: s.scheme_code,
          fullName: s.name,
          beneficiaries: s.active_beneficiaries
        }))
      },
      recentApplications: applications.slice(0, 6),
      recentComplaints: complaints.slice(0, 6),
      recentNotifications: notifications,
      gisLocations,
      leadership
    });
  } catch (err) {
    next(err);
  }
};
