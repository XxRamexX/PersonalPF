/**
 * Migration: add `twitter` column to `profiles` table if not exists.
 * Up: add column (safe-check); Down: remove column if exists.
 */
export async function up(queryInterface, Sequelize) {
  const table = await queryInterface.describeTable('profiles');
  if (!table.twitter) {
    await queryInterface.addColumn('profiles', 'twitter', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
  }
}

export async function down(queryInterface) {
  const table = await queryInterface.describeTable('profiles');
  if (table.twitter) {
    await queryInterface.removeColumn('profiles', 'twitter');
  }
}
