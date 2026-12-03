package fl.ik.physics.pff
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   
   internal class ConstraintSolver
   {
      
      public static const kSolutionTolerance:Number = 0.001;
      
      private var m_world:PffWorld = null;
      
      private var m_dimen:int = 0;
      
      private var m_mat:Vector.<Number> = new Vector.<Number>();
      
      private var m_rhs:Vector.<Number> = new Vector.<Number>();
      
      private var m_sln:Vector.<Number> = new Vector.<Number>();
      
      private var m_map:Vector.<int> = new Vector.<int>();
      
      private var m_nConstraints:int = 0;
      
      private var m_crs:Vector.<Constraint> = new Vector.<Constraint>();
      
      private var m_reusedCrsCount:int = 0;
      
      private var m_reusedCrs:Vector.<Constraint> = new Vector.<Constraint>();
      
      public function ConstraintSolver()
      {
         super();
      }
      
      public function setWorld(param1:PffWorld) : void
      {
         this.m_world = param1;
      }
      
      public function getWorld() : PffWorld
      {
         return this.m_world;
      }
      
      public function getDimen() : int
      {
         return this.m_dimen;
      }
      
      public function getConstraintCount() : int
      {
         return this.m_nConstraints;
      }
      
      public function getConstraint(param1:int) : Constraint
      {
         return this.m_crs[param1];
      }
      
      protected function getMat() : Vector.<Number>
      {
         return this.m_mat;
      }
      
      protected function getRHS() : Vector.<Number>
      {
         return this.m_rhs;
      }
      
      protected function getSln() : Vector.<Number>
      {
         return this.m_sln;
      }
      
      protected function getMap() : Vector.<int>
      {
         return this.m_map;
      }
      
      public function initializeConstraints() : void
      {
         var _loc4_:Constraint = null;
         var _loc5_:int = 0;
         var _loc6_:Number = NaN;
         var _loc7_:Constraint = null;
         this.reallocateSystem();
         var _loc1_:int = 0;
         var _loc2_:PffWorld = this.getWorld();
         this.m_nConstraints = 0;
         var _loc3_:int = _loc2_.constraintCount();
         if(_loc3_ > 0)
         {
            _loc4_ = _loc2_.getConstraint(0);
            _loc5_ = 0;
            while(_loc5_ < _loc3_)
            {
               _loc4_.updateVelocities();
               _loc6_ = _loc4_.getTOC();
               if(_loc6_ < 0)
               {
                  _loc6_ = 0;
               }
               if(_loc4_.getBodyA() != null)
               {
                  this.m_crs.push(_loc4_);
                  ++this.m_nConstraints;
               }
               if(_loc4_.hasFriction())
               {
                  _loc7_ = _loc4_.getFrictionConstraint();
                  this.m_crs.push(_loc7_);
               }
               _loc4_ = _loc4_.getNext();
               _loc5_++;
            }
         }
         this.m_dimen = this.m_crs.length;
      }
      
      protected function reallocateSystem() : void
      {
         this.m_mat.length = 0;
         this.m_rhs.length = 0;
         this.m_sln.length = 0;
         this.m_crs.length = 0;
         this.m_map.length = 0;
         this.m_reusedCrsCount = 0;
         this.m_reusedCrs.length = 0;
      }
      
      protected function clear() : void
      {
         this.m_dimen = 0;
         this.m_mat.length = 0;
         this.m_rhs.length = 0;
         this.m_sln.length = 0;
         this.m_crs.length = 0;
         this.m_map.length = 0;
         this.m_reusedCrsCount = 0;
         this.m_reusedCrs.length = 0;
      }
      
      public function solveSystem() : Boolean
      {
         var _loc2_:Number = NaN;
         var _loc1_:Boolean = true;
         if(this.getDimen() > 0)
         {
            _loc2_ = this.solveLCP(this.getMat(),this.getRHS(),this.getDimen(),this.getSln());
         }
         return _loc1_;
      }
      
      public function solveLCP(param1:Vector.<Number>, param2:Vector.<Number>, param3:int, param4:Vector.<Number>) : Number
      {
         var _loc12_:* = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:int = 0;
         var _loc17_:Constraint = null;
         var _loc18_:Number = NaN;
         var _loc19_:int = 0;
         var _loc20_:int = 0;
         var _loc21_:int = 0;
         var _loc22_:Number = NaN;
         var _loc23_:Number = NaN;
         var _loc24_:Number = NaN;
         var _loc25_:Number = NaN;
         var _loc5_:int = 16;
         var _loc6_:Number = 1e-8;
         var _loc7_:int = 0;
         var _loc8_:Number = 1e+32;
         PffUtils.vectClear(param3,param4);
         var _loc9_:Boolean = false;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         while(_loc11_ < param3)
         {
            if(Math.abs(param1[_loc10_]) < _loc6_)
            {
               param1[_loc10_] = param1[_loc10_] / Math.abs(param1[_loc10_]) * _loc6_;
               _loc9_ = true;
            }
            _loc10_ += param3 + 1;
            _loc11_++;
         }
         while(_loc7_ < _loc5_ && PffUtils.FPSign(_loc8_,kSolutionTolerance) > 0)
         {
            _loc12_ = 0;
            _loc8_ = 0;
            _loc13_ = 0;
            _loc14_ = 0;
            _loc15_ = 0;
            _loc16_ = 0;
            while(_loc16_ < param3)
            {
               _loc17_ = this.getConstraint(_loc12_++);
               _loc18_ = 0;
               _loc20_ = this.m_map[_loc15_];
               _loc21_ = 1;
               while(_loc21_ <= _loc20_)
               {
                  _loc19_ = this.m_map[_loc15_ + _loc21_];
                  _loc18_ += param1[_loc13_ + _loc19_] * param4[_loc19_];
                  _loc21_++;
               }
               _loc22_ = (-_loc18_ + param2[_loc16_]) / param1[_loc14_];
               if(_loc17_.isContact() && _loc22_ < 0)
               {
                  _loc22_ = 0;
               }
               if(_loc17_.isFriction())
               {
                  if(_loc22_ < 0)
                  {
                     _loc22_ = 0;
                  }
                  else
                  {
                     _loc24_ = _loc17_.getCoefficientOfFriction();
                     _loc25_ = Math.abs(_loc24_ * param4[_loc16_ - 1]);
                     if(_loc22_ > _loc25_)
                     {
                        _loc22_ = _loc25_;
                     }
                  }
               }
               _loc23_ = Math.abs(_loc22_ - param4[_loc16_]);
               if(_loc23_ > _loc8_)
               {
                  _loc8_ = _loc23_;
               }
               param4[_loc16_] = _loc22_;
               _loc13_ += param3;
               _loc14_ += param3 + 1;
               _loc15_ += this.m_map[_loc15_] + 1;
               _loc16_++;
            }
            _loc7_++;
            if(PffUtils.FPSign(_loc8_) == 0)
            {
               break;
            }
         }
         return _loc8_;
      }
      
      public function buildConstraintMatrix() : void
      {
         var _loc4_:Point = null;
         var _loc11_:Constraint = null;
         var _loc12_:RigidBody = null;
         var _loc13_:RigidBody = null;
         var _loc14_:Point = null;
         var _loc15_:Point = null;
         var _loc16_:Point = null;
         var _loc17_:Number = NaN;
         var _loc18_:int = 0;
         var _loc19_:Constraint = null;
         var _loc20_:Number = NaN;
         var _loc21_:Number = NaN;
         var _loc22_:RigidBody = null;
         var _loc23_:RigidBody = null;
         var _loc24_:Boolean = false;
         var _loc25_:Point = null;
         var _loc1_:int = this.getDimen();
         if(_loc1_ == 0)
         {
            return;
         }
         var _loc2_:PffWorld = this.getWorld();
         if(_loc2_ == null)
         {
            return;
         }
         var _loc3_:Number = _loc2_.getStepSize();
         var _loc5_:Vector.<Number> = this.getRHS();
         var _loc6_:Vector.<Number> = this.getMat();
         var _loc7_:Vector.<int> = this.getMap();
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         while(_loc10_ < _loc1_)
         {
            _loc7_[_loc8_] = 0;
            _loc11_ = this.getConstraint(_loc10_);
            _loc12_ = _loc11_.getBodyA();
            _loc13_ = _loc11_.getBodyB();
            _loc14_ = _loc11_.getCollisionPoint().subtract(_loc12_.getPosition());
            _loc15_ = _loc11_.getNormal();
            _loc5_[_loc10_] = _loc11_.getTargetVelocity() - _loc11_.getCurrentVelocity();
            _loc16_ = _loc12_.getForce();
            _loc17_ = _loc12_.getTorque();
            _loc5_[_loc10_] -= _loc3_ / _loc12_.getMass() * PffUtils.dot(_loc16_,_loc15_);
            _loc5_[_loc10_] -= _loc3_ / _loc12_.getMomentOfInertia() * _loc17_ * PffUtils.dot(PffUtils.zCross(_loc14_),_loc15_);
            if(_loc13_ != null)
            {
               _loc16_ = _loc13_.getForce();
               _loc17_ = _loc13_.getTorque();
               _loc4_ = _loc11_.getCollisionPoint().subtract(_loc13_.getPosition());
               _loc5_[_loc10_] += _loc3_ / _loc13_.getMass() * PffUtils.dot(_loc16_,_loc15_);
               _loc5_[_loc10_] += _loc3_ / _loc13_.getMomentOfInertia() * _loc17_ * PffUtils.dot(PffUtils.zCross(_loc4_),_loc15_);
            }
            _loc18_ = 0;
            while(_loc18_ < _loc1_)
            {
               _loc6_[_loc9_] = 0;
               _loc19_ = this.getConstraint(_loc18_);
               _loc22_ = _loc19_.getBodyA();
               _loc23_ = _loc19_.getBodyB();
               _loc24_ = false;
               if(_loc22_ == _loc12_ || _loc23_ == _loc12_)
               {
                  _loc20_ = _loc3_ / _loc12_.getMass();
                  if(_loc19_ != _loc11_)
                  {
                     _loc20_ *= PffUtils.dot(_loc19_.getNormal(),_loc15_);
                  }
                  _loc4_ = _loc19_.getCollisionPoint().subtract(_loc12_.getPosition());
                  _loc21_ = PffUtils.cross(_loc4_,_loc19_.getNormal());
                  _loc20_ += _loc21_ * (_loc3_ / _loc12_.getMomentOfInertia()) * PffUtils.dot(PffUtils.zCross(_loc14_),_loc15_);
                  if(_loc12_ == _loc23_)
                  {
                     _loc6_[_loc9_] -= _loc20_;
                  }
                  else
                  {
                     _loc6_[_loc9_] += _loc20_;
                  }
                  _loc24_ = true;
               }
               if(_loc13_ != null && (_loc22_ == _loc13_ || _loc23_ == _loc13_))
               {
                  _loc20_ = _loc3_ / _loc13_.getMass();
                  if(_loc19_ != _loc11_)
                  {
                     _loc20_ *= PffUtils.dot(_loc19_.getNormal(),_loc15_);
                  }
                  _loc4_ = _loc19_.getCollisionPoint().subtract(_loc13_.getPosition());
                  _loc25_ = _loc11_.getCollisionPoint().subtract(_loc13_.getPosition());
                  _loc21_ = PffUtils.cross(_loc4_,_loc19_.getNormal());
                  _loc20_ += _loc3_ / _loc13_.getMomentOfInertia() * _loc21_ * PffUtils.dot(PffUtils.zCross(_loc25_),_loc15_);
                  if(_loc13_ == _loc22_)
                  {
                     _loc6_[_loc9_] -= _loc20_;
                  }
                  else
                  {
                     _loc6_[_loc9_] += _loc20_;
                  }
                  _loc24_ = true;
               }
               _loc9_++;
               if(_loc24_ && _loc10_ != _loc18_)
               {
                  _loc7_[_loc8_] += 1;
                  _loc7_[_loc8_ + _loc7_[_loc8_]] = _loc18_;
               }
               _loc18_++;
            }
            _loc8_ += _loc7_[_loc8_] + 1;
            _loc10_++;
         }
      }
      
      public function applyForcesToObjects() : void
      {
         var _loc1_:int = 0;
         var _loc2_:Vector.<Constraint> = null;
         var _loc3_:Point = null;
         var _loc4_:Number = NaN;
         var _loc5_:Point = null;
         var _loc7_:* = 0;
         var _loc8_:int = 0;
         var _loc9_:Constraint = null;
         var _loc10_:Number = NaN;
         var _loc11_:Point = null;
         var _loc12_:RigidBody = null;
         var _loc13_:RigidBody = null;
         var _loc6_:int = 0;
         while(_loc6_ < 2)
         {
            if(_loc6_ == 0)
            {
               _loc2_ = this.m_crs;
               _loc1_ = this.m_dimen;
            }
            else
            {
               _loc2_ = this.m_reusedCrs;
               _loc1_ = this.m_reusedCrsCount;
            }
            _loc7_ = 0;
            _loc8_ = 0;
            while(_loc8_ < _loc1_)
            {
               _loc9_ = _loc2_[_loc7_++];
               _loc10_ = _loc6_ == 0 ? this.m_sln[_loc8_] : _loc9_.getSolution();
               _loc11_ = _loc9_.getNormal();
               _loc9_.setSolution(_loc10_);
               _loc12_ = _loc9_.getBodyA();
               if(_loc12_ != null)
               {
                  _loc3_ = _loc9_.getCollisionPoint().subtract(_loc12_.getPosition());
                  _loc4_ = _loc10_ * PffUtils.cross(_loc3_,_loc11_);
                  _loc5_ = PffUtils.scaleVec(_loc11_,_loc10_);
                  _loc12_.addForce(_loc5_);
                  _loc12_.addTorque(_loc4_);
               }
               _loc13_ = _loc9_.getBodyB();
               if(_loc13_ != null)
               {
                  _loc3_ = _loc9_.getCollisionPoint().subtract(_loc13_.getPosition());
                  _loc4_ = -_loc10_ * PffUtils.cross(_loc3_,_loc11_);
                  _loc5_ = PffUtils.negate(PffUtils.scaleVec(_loc11_,_loc10_));
                  _loc13_.addForce(_loc5_);
                  _loc13_.addTorque(_loc4_);
               }
               _loc8_++;
            }
            _loc6_++;
         }
      }
      
      public function updateBodyVelocities() : void
      {
         var _loc2_:int = 0;
         var _loc3_:Vector.<Constraint> = null;
         var _loc5_:int = 0;
         var _loc6_:Constraint = null;
         var _loc7_:RigidBody = null;
         var _loc1_:int = RigidBody.incCurrentCounterValue();
         var _loc4_:int = 0;
         while(_loc4_ < 2)
         {
            if(_loc4_ == 0)
            {
               _loc3_ = this.m_crs;
               _loc2_ = this.m_dimen;
            }
            else
            {
               _loc3_ = this.m_reusedCrs;
               _loc2_ = this.m_reusedCrsCount;
            }
            _loc5_ = 0;
            while(_loc5_ < _loc2_)
            {
               _loc6_ = _loc3_[_loc5_];
               _loc7_ = _loc6_.getBodyA();
               if(_loc7_.getCounter() != _loc1_)
               {
                  _loc7_.setStep(_loc7_.getWorld().getStepCount());
                  _loc7_.stepVelocity();
                  _loc7_.setCounter(_loc1_);
               }
               _loc7_ = _loc6_.getBodyB();
               if(_loc7_ != null && _loc7_.getCounter() != _loc1_)
               {
                  _loc7_.setStep(_loc7_.getWorld().getStepCount());
                  _loc7_.stepVelocity();
                  _loc7_.setCounter(_loc1_);
               }
               _loc5_++;
            }
            _loc4_++;
         }
      }
      
      public function updateAppliedForces() : void
      {
         var _loc3_:int = 0;
         var _loc4_:Vector.<Constraint> = null;
         var _loc6_:int = 0;
         var _loc7_:Constraint = null;
         var _loc8_:RigidBody = null;
         var _loc1_:int = RigidBody.incCurrentCounterValue();
         var _loc2_:Number = this.getWorld().getDamping();
         var _loc5_:int = 0;
         while(_loc5_ < 2)
         {
            if(_loc5_ == 0)
            {
               _loc4_ = this.m_crs;
               _loc3_ = this.m_dimen;
            }
            else
            {
               _loc4_ = this.m_reusedCrs;
               _loc3_ = this.m_reusedCrsCount;
            }
            _loc6_ = 0;
            while(_loc6_ < _loc3_)
            {
               _loc7_ = _loc4_[_loc6_];
               _loc8_ = _loc7_.getBodyA();
               if(_loc8_.getCounter() != _loc1_)
               {
                  _loc8_.setTorque(0);
                  _loc8_.setForce(PffUtils.scaleVec(this.m_world.getGravity(),_loc8_.getMass()));
                  _loc8_.addAllAppliedSpringForces();
                  _loc8_.applyDamping(_loc2_);
                  _loc8_.setCounter(_loc1_);
               }
               _loc8_ = _loc7_.getBodyB();
               if(_loc8_ != null && _loc8_.getCounter() != _loc1_)
               {
                  _loc8_.setTorque(0);
                  _loc8_.setForce(PffUtils.scaleVec(this.m_world.getGravity(),_loc8_.getMass()));
                  _loc8_.addAllAppliedSpringForces();
                  _loc8_.applyDamping(_loc2_);
                  _loc8_.setCounter(_loc1_);
               }
               _loc6_++;
            }
            _loc5_++;
         }
      }
   }
}

