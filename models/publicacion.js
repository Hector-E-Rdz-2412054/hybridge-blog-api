'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Publicacion extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Publicacion.init({
    title: DataTypes.STRING,
    content: DataTypes.TEXT,
    excerpt: DataTypes.STRING,
    authorId: DataTypes.INTEGER,
    publishedAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Publicacion',
  });
  return Publicacion;
};